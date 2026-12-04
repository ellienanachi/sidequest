// QuestFilters: the search box and the category, size and location filters above the board.
// The parent owns the values; this component only draws them and reports changes.
import { peso, titleCase } from '../../utils/format.js'

const FIELD = 'rounded-full border border-[#c8b48a] bg-[#fbf8f2] px-4 py-2 text-sm outline-none focus:border-[#1f3a30]'

function QuestFilters({ filters, categories, sizes, onChange, onSearch, onClear }) {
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

  const hasFilters = filters.q || filters.categoryId || filters.size || filters.location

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
        {sizes.map((size) => (
          <option key={size.size} value={size.size}>
            {titleCase(size.size)} ({peso(size.minReward)}–{peso(size.maxReward)})
          </option>
        ))}
      </select>
      <input
        value={filters.location}
        onChange={(e) => onChange({ ...filters, location: e.target.value })}
        placeholder="Location, e.g. Library"
        className={FIELD + ' w-44'}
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
