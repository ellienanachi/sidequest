// ReportTypeFilter: all, QUEST, USER or ACCEPTANCE (disputes).
const TYPES = [
  { value: '', label: 'All types' },
  { value: 'QUEST', label: 'Quests' },
  { value: 'USER', label: 'Users' },
  { value: 'ACCEPTANCE', label: 'Disputes' },
]

function ReportTypeFilter({ targetType, onChange }) {
  return (
    <select
      value={targetType}
      onChange={(e) => onChange(e.target.value)}
      className="rounded-full border border-[#c8b48a] bg-[#fbf8f2] px-4 py-2 text-sm font-semibold outline-none"
    >
      {TYPES.map((type) => (
        <option key={type.value} value={type.value}>
          {type.label}
        </option>
      ))}
    </select>
  )
}

export default ReportTypeFilter
