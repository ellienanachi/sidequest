import { useEffect, useState } from 'react'
import { getJson } from '../utils/api.js'
import { getCategories, withNames } from '../utils/lookups.js'
import QuestCard from '../components/QuestCard.jsx'
import QuestFilters from '../components/discovery/QuestFilters.jsx'

const NO_FILTERS = { q: '', categoryId: '', size: '', location: '', minReward: '', maxReward: '' }

// Does the quest match every filter that has a value?
function matches(quest, filters) {
  const q = filters.q.trim().toLowerCase()
  const location = filters.location.trim().toLowerCase()
  if (q && !(quest.title + ' ' + quest.description).toLowerCase().includes(q)) return false
  if (filters.categoryId && quest.categoryId !== Number(filters.categoryId)) return false
  if (filters.size && quest.size !== filters.size) return false
  if (location && !(quest.location || '').toLowerCase().includes(location)) return false
  if (filters.minReward && quest.reward < Number(filters.minReward)) return false
  if (filters.maxReward && quest.reward > Number(filters.maxReward)) return false
  return true
}

// The Quest Board ("Near you"): the open quests from GET /api/quests,
// narrowed down here in the browser by the search box and filters.
function QuestBoard({ me }) {
  const [quests, setQuests] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [filters, setFilters] = useState(NO_FILTERS) // what is typed in the boxes
  const [applied, setApplied] = useState(NO_FILTERS) // what the board is showing

  useEffect(() => {
    let ignore = false

    async function loadQuests() {
      try {
        // GET /api/quests returns every status, so keep only the open ones.
        const [all, categoryData] = await Promise.all([getJson('/quests'), getCategories()])
        const open = await withNames(all.filter((quest) => quest.status === 'OPEN'))
        if (!ignore) {
          setQuests(open)
          setCategories(categoryData)
        }
      } catch (err) {
        if (!ignore) setError(err.message)
      }
      if (!ignore) setLoading(false)
    }

    loadQuests()
    return () => {
      ignore = true
    }
  }, [])

  function handleClear() {
    setFilters(NO_FILTERS)
    setApplied(NO_FILTERS)
  }

  const shown = quests.filter((quest) => matches(quest, applied))
  const isFiltered = Object.values(applied).some((value) => value.trim())

  return (
    <main className="mx-auto max-w-[1240px] px-4 py-8 md:px-10">
      <h1 className="mb-4 font-display text-5xl leading-none font-black text-[#1f3a30] md:text-6xl">NEAR YOU!!</h1>

      <QuestFilters
        filters={filters}
        categories={categories}
        nearMe={me ? me.preferredLocation : null}
        onChange={setFilters}
        onSearch={(next) => setApplied({ ...next })}
        onClear={handleClear}
      />

      {loading && <p className="text-[#7f8b6a]">Loading quests...</p>}

      {!loading && error && (
        <p className="rounded-2xl border-2 border-dashed border-[#7f8b6a] px-4 py-12 text-center text-[#b83f45]">
          Couldn’t load quests ({error}). Is Spring Boot running on port 8080?
        </p>
      )}

      {!loading && !error && shown.length === 0 && (
        <p className="rounded-2xl border-2 border-dashed border-[#7f8b6a] px-4 py-12 text-center text-[#6d7660]">
          {isFiltered ? 'No quests match that search. Try fewer filters.' : 'No open quests right now. Check back later!'}
        </p>
      )}

      {!loading && !error && shown.length > 0 && (
        <>
          <p className="mb-6 text-sm text-[#6d7660]">
            {shown.length} open {shown.length === 1 ? 'quest' : 'quests'}
          </p>
          <div className="grid grid-cols-1 gap-x-10 gap-y-8 lg:grid-cols-2">
            {/* One QuestCard per quest. "key" helps React tell the cards apart. */}
            {shown.map((quest) => (
              <QuestCard key={quest.id} quest={quest} />
            ))}
          </div>
        </>
      )}
    </main>
  )
}

export default QuestBoard
