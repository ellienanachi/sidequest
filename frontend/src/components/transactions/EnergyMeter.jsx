// EnergyMeter: your energy. Posting a quest spends 1 to 3 (by size); a rejected quest gives it back.
function EnergyMeter({ me }) {
  return (
    <div className="rounded-2xl bg-[#1f3a30] p-5 text-[#f4efe6]">
      <p className="text-xs font-bold tracking-wide text-[#c8b48a] uppercase">Energy ⚡</p>
      <p className="font-display text-3xl font-black">{me.energy}</p>
      <p className="mt-2 text-xs opacity-80">Posting costs 1 (small), 2 (medium) or 3 (large).</p>
    </div>
  )
}

export default EnergyMeter
