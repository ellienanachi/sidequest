// QuestFilters: the search box and the category, size, location and reward filters above the board.
// "Near me" fills in the location you set on your profile.
// The parent owns the values; this component only draws them and reports changes.
import { peso, titleCase } from '../../utils/format.js'
import { SIZES } from '../../utils/lookups.js'

const FIELD = 'rounded-full border border-[#c8b48a] bg-[#fbf8f2] px-4 py-2 text-sm outline-none focus:border-[#1f3a30]'

function QuestFilters({ filters, categories, nearMe, onChange, onSearch, onClear }) {
  function handleSubmit(e) {
    e.preventDefault()
    onSearch(filters)
  }

  // A dropdown searches straight away; typing waits for Enter or the Search button.
  function handleSelect(name, value) {
    const next = { ...filters, [name]: value }
    onChange(next)
    onSearch(next)
  }

  const hasFilters = Object.values(filters).some(Boolean)

  return (
    <form onSubmit={handleSubmit} className="mb-8 flex flex-wrap gap-2">
      <input
        value={filters.q}
        onChange={(e) => onChange({ ...filters, q: e.target.value })}
        placeholder="Search quests, e.g. print"
        className={FIELD + ' min-w-[220px] flex-1'}
      />
      <select
        value={filters.categoryId}
        onChange={(e) => handleSelect('categoryId', e.target.value)}
        className={FIELD}
      >
        <option value="">All categories</option>
        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </select>
      <select value={filters.size} onChange={(e) => handleSelect('size', e.target.value)} className={FIELD}>
        <option value="">Any size</option>
        {SIZES.map((size) => (
          <option key={size.size} value={size.size}>
            {titleCase(size.size) + ' (' + peso(size.minReward) + (size.maxReward ? '–' + peso(size.maxReward) : '+') + ')'}
          </option>
        ))}
      </select>
      <input
        value={filters.location}
        onChange={(e) => onChange({ ...filters, location: e.target.value })}
        placeholder="Location, e.g. Library"
        className={FIELD + ' w-44'}
      />
      {nearMe && (
        <button
          type="button"
          onClick={() => handleSelect('location', nearMe)}
          className="rounded-full border border-[#1f3a30] px-4 py-2 text-sm font-semibold text-[#1f3a30] hover:bg-[#efe6d6]"
        >
          📍 Near me
        </button>
      )}
      <input
        type="number"
        min="0"
        value={filters.minReward}
        onChange={(e) => onChange({ ...filters, minReward: e.target.value })}
        placeholder="Min ₱"
        aria-label="Minimum reward"
        className={FIELD + ' w-24'}
      />
      <input
        type="number"
        min="0"
        value={filters.maxReward}
        onChange={(e) => onChange({ ...filters, maxReward: e.target.value })}
        placeholder="Max ₱"
        aria-label="Maximum reward"
        className={FIELD + ' w-24'}
      />
      <button
        type="submit"
        className="rounded-full bg-[#1f3a30] px-5 py-2 text-sm font-semibold text-[#f4efe6] hover:bg-[#2c5143]"
      >
        Search
      </button>
      {hasFilters && (
        <button type="button" onClick={onClear} className="rounded-full px-4 py-2 text-sm hover:bg-[#efe6d6]">
          Clear
        </button>
      )}
    </form>
  )
}

export default QuestFilters
