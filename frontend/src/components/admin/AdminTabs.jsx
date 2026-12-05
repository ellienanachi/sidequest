// AdminTabs: a row of pill buttons, used for the status tabs and filters on the admin pages.
// options: [{ value: 'OPEN', label: 'Open' }, ...]
function AdminTabs({ options, value, onChange }) {
  return (
    <div className="flex flex-wrap gap-1 rounded-full bg-[#efe6d6] p-1">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          className={
            option.value === value
              ? 'rounded-full bg-[#1f3a30] px-4 py-1.5 text-sm font-semibold text-[#f4efe6]'
              : 'rounded-full px-4 py-1.5 text-sm font-semibold text-[#1f3a30] hover:bg-[#fbf8f2]'
          }
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

export default AdminTabs
