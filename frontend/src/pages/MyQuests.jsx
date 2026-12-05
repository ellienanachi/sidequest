// My Quests page (Objective 4): every quest you're part of, with the escrow steps and buttons,
// the quests you posted, and your energy.
// GET /api/acceptances?userId=, GET /api/quests/posted?userId=, POST /api/acceptances/{id}/{action}.
import { useEffect, useState } from 'react'
import { CURRENT_USER_ID } from '../currentUser.js'
import { getJson, postJson } from '../utils/api.js'
import EnergyMeter from '../components/transactions/EnergyMeter.jsx'
import AcceptanceCard from '../components/transactions/AcceptanceCard.jsx'
import PostedQuestRow from '../components/transactions/PostedQuestRow.jsx'

const FILTERS = [
  { value: 'ALL', label: 'All' },
  { value: 'ADVENTURER', label: 'Quests I’m doing' },
  { value: 'GIVER', label: 'My quests someone took' },
]

function MyQuests({ me, onMeChange }) {
  const [acceptances, setAcceptances] = useState([])
  const [posted, setPosted] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('ALL')

  useEffect(() => {
    let ignore = false

    async function loadMine() {
      try {
        const [acceptanceData, postedData] = await Promise.all([
          getJson('/acceptances?userId=' + CURRENT_USER_ID),
          getJson('/quests/posted?userId=' + CURRENT_USER_ID),
        ])
        if (!ignore) {
          setAcceptances(acceptanceData)
          setPosted(postedData)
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
  }, [])

  // fund, done, confirm or cancel. The card shows the error if it fails.
  async function handleAction(acceptanceId, action, body = {}) {
    const updated = await postJson('/acceptances/' + acceptanceId + '/' + action, { userId: CURRENT_USER_ID, ...body })
    setAcceptances(acceptances.map((item) => (item.id === acceptanceId ? updated : item)))
    // The quest's board status changed too (e.g. back to Open after backing out).
    setPosted(await getJson('/quests/posted?userId=' + CURRENT_USER_ID))
    onMeChange(await getJson('/users/' + CURRENT_USER_ID))
  }

  async function handleReview(acceptanceId, rating, comment) {
    await postJson('/reviews', { acceptanceId, reviewerId: CURRENT_USER_ID, rating, comment })
    setAcceptances(
      acceptances.map((item) =>
        item.id === acceptanceId ? { ...item, reviewedBy: [...item.reviewedBy, CURRENT_USER_ID] } : item
      )
    )
  }

  const shown = acceptances.filter((item) => {
    if (filter === 'ADVENTURER') return item.adventurerId === CURRENT_USER_ID
    if (filter === 'GIVER') return item.posterId === CURRENT_USER_ID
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
        {me && (
          <div>
            <EnergyMeter me={me} />
            {!me.guildPassActive && (
              <a href="#/guild-pass" className="mt-2 block text-center text-sm font-semibold text-[#1f3a30] underline">
                Get Guild Pass: no ads, energy cap 20
              </a>
            )}
          </div>
        )}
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
                <PostedQuestRow key={quest.id} quest={quest} />
              ))}
            </ul>
          )}
        </section>
      )}
    </main>
  )
}

export default MyQuests
