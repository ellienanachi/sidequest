// EnergyMeter: your energy (posting and accepting quests spends it) and when the next point comes back.
function EnergyMeter({ me }) {
  const percent = Math.round((me.energy * 100) / me.maxEnergy)
  const isFull = me.energy >= me.maxEnergy

  return (
    <div className="rounded-2xl bg-[#1f3a30] p-5 text-[#f4efe6]">
      <div className="flex items-baseline justify-between">
        <p className="text-xs font-bold tracking-wide text-[#c8b48a] uppercase">Energy ⚡</p>
        <p className="text-xs opacity-75">{me.tier === 'GUILD_PASS' ? 'Guild Pass' : 'Free'} tier</p>
      </div>
      <p className="font-display text-3xl font-black">
        {me.energy} <span className="text-lg opacity-60">/ {me.maxEnergy}</span>
      </p>
      <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[#f4efe6]/20">
        <div className="h-full rounded-full bg-[#c8b48a]" style={{ width: percent + '%' }} />
      </div>
      <p className="mt-2 text-xs opacity-80">
        {isFull ? 'Full!' : '+1 in ' + me.minutesUntilNextEnergy + ' min'} · Accepting costs 1, posting 1 to 3.
      </p>
    </div>
  )
}

export default EnergyMeter
