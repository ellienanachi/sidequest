// My Quests page (Objective 4): every request you're part of, with the escrow steps and buttons,
// the quests you posted, and your energy.
//   GET /api/quest-acceptances/adventurer/{you}  the quests you asked to do
//   GET /api/quests?posterId={you}               the quests you posted, and their requests
//   GET /api/payments/payer/{id}                 the escrow payments
// The buttons PATCH the request's status (requested -> accepted -> in_progress -> completed)
// and the payment's status (pending -> held -> released or refunded).
import { useEffect, useState } from 'react'
import { CURRENT_USER, CURRENT_USER_ID } from '../currentUser.js'
import { getJson, patchJson, postJson } from '../utils/api.js'
import { getName, getPublicProfile, questWithNames, withNames } from '../utils/lookups.js'
import { tellUser } from '../utils/notify.js'
import EnergyMeter from '../components/transactions/EnergyMeter.jsx'
import AcceptanceCard from '../components/transactions/AcceptanceCard.jsx'
import PostedQuestRow from '../components/transactions/PostedQuestRow.jsx'

const FILTERS = [
  { value: 'ALL', label: 'All' },
  { value: 'ADVENTURER', label: 'Quests I’m doing' },
  { value: 'GIVER', label: 'Requests for my quests' },
]

// The newest payment for a request, or null.
function paymentFor(payments, acceptanceId) {
  return payments.find((p) => p.acceptanceId === acceptanceId) || null
}

// Did you already review the other person for this quest? Their public profile lists the reviews.
async function hasReviewed(otherUserId, questId) {
  try {
    const profile = await getPublicProfile(otherUserId, true)
    return profile.reviews.some((r) => r.reviewerId === CURRENT_USER_ID && r.questId === questId)
  } catch {
    return false
  }
}

// Every request you're part of, as one list of cards (newest first).
async function loadEverything() {
  const [asAdventurer, postedRaw, myPayments] = await Promise.all([
    getJson('/quest-acceptances/adventurer/' + CURRENT_USER_ID),
    getJson('/quests?posterId=' + CURRENT_USER_ID),
    getJson('/payments/payer/' + CURRENT_USER_ID),
  ])
  const posted = await withNames(postedRaw)

  // Requests for your quests. Declined ones are hidden here (the adventurer still sees them).
  const perQuest = await Promise.all(posted.map((quest) => getJson('/quest-acceptances/quest/' + quest.id)))
  const giverItems = await Promise.all(
    perQuest
      .flat()
      .filter((a) => a.status !== 'rejected')
      .map(async (a) => {
        const quest = posted.find((q) => q.id === a.questId)
        return {
          ...a,
          isAdventurer: false,
          questTitle: quest.title,
          reward: quest.reward,
          posterId: CURRENT_USER_ID,
          posterName: CURRENT_USER.fullName,
          adventurerName: await getName(a.adventurerId),
          payment: paymentFor(myPayments, a.id),
        }
      })
  )

  // Quests you asked to do. The quest giver pays, so their payments say if it's in escrow.
  const adventurerItems = await Promise.all(
    asAdventurer.map(async (a) => {
      const quest = await questWithNames(a.questId)
      const theirPayments = await getJson('/payments/payer/' + quest.posterId).catch(() => [])
      return {
        ...a,
        isAdventurer: true,
        questTitle: quest.title,
        reward: quest.reward,
        posterId: quest.posterId,
        posterName: quest.posterName,
        adventurerName: CURRENT_USER.fullName,
        payment: paymentFor(theirPayments, a.id),
      }
    })
  )

  const items = [...giverItems, ...adventurerItems].sort((a, b) => b.id - a.id)
  // Mark the finished ones you already rated.
  await Promise.all(
    items
      .filter((item) => item.status === 'completed')
      .map(async (item) => {
        item.reviewed = await hasReviewed(item.isAdventurer ? item.posterId : item.adventurerId, item.questId)
      })
  )

  const waiting = {}
  perQuest.flat().forEach((a) => {
    if (a.status === 'requested') waiting[a.questId] = (waiting[a.questId] || 0) + 1
  })
  return { items, posted, waiting }
}

function MyQuests({ me }) {
  const [items, setItems] = useState([])
  const [posted, setPosted] = useState([])
  const [waiting, setWaiting] = useState({}) // questId -> requests waiting for you
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('ALL')
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    let ignore = false

    async function loadMine() {
      try {
        const data = await loadEverything()
        if (!ignore) {
          setItems(data.items)
          setPosted(data.posted)
          setWaiting(data.waiting)
        }
      } catch (err) {
        if (!ignore) setError(err.message)
      }
      if (!ignore) setLoading(false)
    }

    loadMine()
    return () => {
      ignore = true
    }
  }, [reloadCount])

  // accept, decline, pay, confirm or cancel. The card shows the error if one fails.
  async function handleAction(item, action, method) {
    const setStatus = (status) => patchJson('/quest-acceptances/' + item.id + '/status', { status })
    const setPayment = (status) => patchJson('/payments/' + item.payment.id + '/status', { status })
    const held = item.payment && item.payment.status === 'held'

    if (action === 'accept') {
      await setStatus('accepted')
      // One adventurer per quest: decline the other requests for it.
      const others = items.filter((o) => !o.isAdventurer && o.questId === item.questId && o.id !== item.id && o.status === 'requested')
      await Promise.all(others.map((o) => patchJson('/quest-acceptances/' + o.id + '/status', { status: 'rejected' })))
    } else if (action === 'decline') {
      await setStatus('rejected')
    } else if (action === 'pay') {
      const payment = await postJson('/payments', {
        payerId: CURRENT_USER_ID,
        acceptanceId: item.id,
        amount: item.reward,
        method,
      })
      await patchJson('/payments/' + payment.id + '/status', { status: 'held' })
      await setStatus('in_progress')
    } else if (action === 'confirm') {
      await setStatus('completed')
      if (held) await setPayment('released')
    } else if (action === 'cancel') {
      await setStatus('cancelled')
      if (held) await setPayment('refunded')
      const otherId = item.isAdventurer ? item.posterId : item.adventurerId
      const who = (item.isAdventurer ? item.adventurerName : item.posterName).split(' ')[0]
      await tellUser(otherId, item.questId, 'quest_cancelled', who + ' cancelled "' + item.questTitle + '".')
    }
    setReloadCount((count) => count + 1)
  }

  async function handleReview(item, rating, comment) {
    await postJson('/reviews', { acceptanceId: item.id, reviewerId: CURRENT_USER_ID, rating, comment })
    setItems(items.map((other) => (other.id === item.id ? { ...other, reviewed: true } : other)))
  }

  const shown = items.filter((item) => {
    if (filter === 'ADVENTURER') return item.isAdventurer
    if (filter === 'GIVER') return !item.isAdventurer
    return true
  })

  return (
    <main className="mx-auto max-w-[1040px] p-4 md:p-10">
      <div className="mb-6 grid gap-5 md:grid-cols-[1fr_300px] md:items-end">
        <div>
          <h1 className="font-display text-4xl font-black text-[#1f3a30]">MY QUESTS</h1>
          <p className="mt-1 text-[#6d7660]">
            The reward waits in escrow until the quest giver confirms the work. Rate each other once it’s done.
          </p>
        </div>
        {me && <EnergyMeter me={me} />}
      </div>

      <div className="mb-5 flex flex-wrap gap-1 rounded-full bg-[#efe6d6] p-1 md:inline-flex">
        {FILTERS.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => setFilter(option.value)}
            className={
              option.value === filter
                ? 'rounded-full bg-[#1f3a30] px-4 py-1.5 text-sm font-semibold text-[#f4efe6]'
                : 'rounded-full px-4 py-1.5 text-sm font-semibold text-[#1f3a30] hover:bg-[#fbf8f2]'
            }
          >
            {option.label}
          </button>
        ))}
      </div>

      {loading && <p className="text-[#7f8b6a]">Loading your quests...</p>}
      {!loading && error && <p className="text-[#b83f45]">{error}</p>}
      {!loading && !error && shown.length === 0 && (
        <p className="rounded-2xl border-2 border-dashed border-[#c8b48a] p-10 text-center text-[#7f8b6a]">
          Nothing here yet. Find something on the <a href="#/" className="underline">Quest Board</a>!
        </p>
      )}
      {!loading && !error && shown.length > 0 && (
        <ul className="flex flex-col gap-3">
          {shown.map((item) => (
            <AcceptanceCard key={item.id} item={item} onAction={handleAction} onReview={handleReview} />
          ))}
        </ul>
      )}

      {!loading && !error && (
        <section className="mt-10">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-black text-[#1f3a30]">QUESTS I POSTED</h2>
            <a href="#/post" className="rounded-full bg-[#1f3a30] px-4 py-1.5 text-sm font-semibold text-[#f4efe6] hover:bg-[#2c5143]">
              + Post a quest
            </a>
          </div>
          {posted.length === 0 ? (
            <p className="text-[#7f8b6a]">You haven’t posted a quest yet.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {posted.map((quest) => (
                <PostedQuestRow key={quest.id} quest={quest} requestCount={waiting[quest.id] || 0} />
              ))}
            </ul>
          )}
        </section>
      )}
    </main>
  )
}

export default MyQuests
