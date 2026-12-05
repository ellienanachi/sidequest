import { useEffect, useState } from 'react'
import { getJson } from '../utils/api.js'
import QuestCard from '../components/QuestCard.jsx'
import QuestFilters from '../components/discovery/QuestFilters.jsx'
import AdSlot from '../components/discovery/AdSlot.jsx'

const NO_FILTERS = { q: '', categoryId: '', size: '', location: '', minReward: '', maxReward: '' }

// {q: "print", size: ""} -> "?q=print". Empty filters are left out.
function toQuery(filters) {
  const params = new URLSearchParams()
  Object.entries(filters).forEach(([name, value]) => {
    if (value.trim()) params.set(name, value.trim())
  })
  const text = params.toString()
  return text ? '?' + text : ''
}

// The Quest Board ("Near you"): every open quest from GET /api/quests,
// narrowed down by the search box and filters. Free accounts see an ad slot (Guild Pass removes it).
function QuestBoard({ me }) {
  const [quests, setQuests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [categories, setCategories] = useState([])
  const [sizes, setSizes] = useState([])

  const [filters, setFilters] = useState(NO_FILTERS) // what is typed in the boxes
  const [applied, setApplied] = useState(NO_FILTERS) // what the board is showing

  // The dropdown choices, once.
  useEffect(() => {
    let ignore = false

    async function loadChoices() {
      try {
        const [categoryData, sizeData] = await Promise.all([getJson('/categories'), getJson('/quest-sizes')])
        if (!ignore) {
          setCategories(categoryData)
          setSizes(sizeData)
        }
      } catch {
        // The board shows the error from the quest list below.
      }
    }

    loadChoices()
    return () => {
      ignore = true
    }
  }, [])

  // The quests, again every time a search is applied.
  useEffect(() => {
    let ignore = false

    async function loadQuests() {
      try {
        const data = await getJson('/quests' + toQuery(applied))
        if (!ignore) {
          setQuests(data)
          setError('')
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
  }, [applied])

  // A copy, so pressing Search again with the same filters still reloads
  // (React skips the reload when it gets the same object back, and "Loading..." would stay on).
  function handleSearch(next) {
    setLoading(true)
    setApplied({ ...next })
  }

  function handleClear() {
    setFilters(NO_FILTERS)
    handleSearch(NO_FILTERS)
  }

  const isFiltered = toQuery(applied) !== ''

  return (
    <main className="mx-auto max-w-[1240px] px-4 py-8 md:px-10">
      <h1 className="mb-4 font-display text-5xl leading-none font-black text-[#1f3a30] md:text-6xl">NEAR YOU!!</h1>

      <QuestFilters
        filters={filters}
        categories={categories}
        sizes={sizes}
        nearMe={me ? me.preferredLocation : null}
        onChange={setFilters}
        onSearch={handleSearch}
        onClear={handleClear}
      />

      {me && me.role !== 'ADMIN' && !me.guildPassActive && <AdSlot />}

      {loading && <p className="text-[#7f8b6a]">Loading quests...</p>}

      {!loading && error && (
        <p className="rounded-2xl border-2 border-dashed border-[#7f8b6a] px-4 py-12 text-center text-[#b83f45]">
          Couldn’t load quests ({error}). Is Spring Boot running on port 8080?
        </p>
      )}

      {!loading && !error && quests.length === 0 && (
        <p className="rounded-2xl border-2 border-dashed border-[#7f8b6a] px-4 py-12 text-center text-[#6d7660]">
          {isFiltered ? 'No quests match that search. Try fewer filters.' : 'No open quests right now. Check back later!'}
        </p>
      )}

      {!loading && !error && quests.length > 0 && (
        <>
          <p className="mb-6 text-sm text-[#6d7660]">
            {quests.length} open {quests.length === 1 ? 'quest' : 'quests'}
          </p>
          <div className="grid grid-cols-1 gap-x-10 gap-y-8 lg:grid-cols-2">
            {/* One QuestCard per quest. "key" helps React tell the cards apart. */}
            {quests.map((quest) => (
              <QuestCard key={quest.id} quest={quest} />
            ))}
          </div>
        </>
      )}
    </main>
  )
}

export default QuestBoard
