// My Quests page: every quest you're part of, as quest giver or adventurer, and your energy.
// Your chats (GET /api/messages/conversations) say which quests and who the other person is;
// GET /api/acceptances says who the adventurer is, so we know your role.
import { useEffect, useState } from 'react'
import { CURRENT_USER_ID } from '../currentUser.js'
import { getJson, postJson } from '../utils/api.js'
import EnergyMeter from '../components/transactions/EnergyMeter.jsx'
import AcceptanceCard from '../components/transactions/AcceptanceCard.jsx'

const FILTERS = [
  { value: 'ALL', label: 'All' },
  { value: 'ADVENTURER', label: 'Quests I’m doing' },
  { value: 'GIVER', label: 'Quests I posted' },
]

function MyQuests({ me }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('ALL')

  useEffect(() => {
    let ignore = false

    async function loadMine() {
      try {
        const [conversations, acceptances] = await Promise.all([
          getJson('/messages/conversations?userId=' + CURRENT_USER_ID),
          getJson('/acceptances'),
        ])
        const adventurerOf = {}
        acceptances.forEach((acceptance) => {
          adventurerOf[acceptance.id] = acceptance.adventurerId
        })
        const mine = conversations.map((conversation) => ({
          ...conversation,
          isAdventurer: adventurerOf[conversation.acceptanceId] === CURRENT_USER_ID,
        }))
        if (!ignore) setItems(mine)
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

  async function handleReview(acceptanceId, rating, comment) {
    await postJson('/reviews', { acceptanceId, reviewerId: CURRENT_USER_ID, rating, comment })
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
            Quests you accepted and quests you posted that someone took. Rate the other person once a quest is done.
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
            <AcceptanceCard key={item.acceptanceId} item={item} onReview={handleReview} />
          ))}
        </ul>
      )}
    </main>
  )
}

export default MyQuests
