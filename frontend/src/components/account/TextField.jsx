// TextField: a label with an input under it. Used by every form in the app.
// Extra props (type, placeholder, required...) go straight to the <input>.
function TextField({ label, hint, value, onChange, ...inputProps }) {
  return (
    <label className="flex flex-col gap-1 text-sm font-semibold text-[#1f3a30]">
      {label}
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-xl border border-[#c8b48a] bg-white px-3 py-2 font-normal text-[#1f2a24] outline-none focus:border-[#1f3a30]"
        {...inputProps}
      />
      {hint && <span className="text-xs font-normal text-[#7f8b6a]">{hint}</span>}
    </label>
  )
}

export default TextField
