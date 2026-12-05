// AdSlot: where a sponsor's ad goes for free accounts (the workbook's ad revenue).
// A placeholder for now; the Guild Pass removes it.
function AdSlot() {
  return (
    <aside className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-dashed border-[#c8b48a] bg-[#fbf8f2] px-5 py-4">
      <div>
        <p className="text-xs font-bold tracking-wide text-[#7f8b6a] uppercase">Ad</p>
        <p className="text-sm text-[#6d7660]">Campus sponsors show their ads here to free accounts.</p>
      </div>
      <a href="#/guild-pass" className="rounded-full bg-[#1f3a30] px-4 py-1.5 text-sm font-semibold text-[#f4efe6] hover:bg-[#2c5143]">
        Remove ads with Guild Pass
      </a>
    </aside>
  )
}

export default AdSlot
