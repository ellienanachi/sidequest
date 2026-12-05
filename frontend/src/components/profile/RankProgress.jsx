// RankProgress: rank title, points and the progress bar to the next rank.
function RankProgress({ rank }) {
  return (
    <div>
      <p className="text-xs font-bold tracking-wide text-[#c8b48a] uppercase">
        Guild rank {rank.level} of {rank.maxLevel}
      </p>
      <p className="font-display text-4xl font-black">{rank.title.toUpperCase()}</p>
      <p className="mt-1 text-sm opacity-80">{rank.points} points</p>

      <div className="mt-4 h-3 overflow-hidden rounded-full bg-[#f4efe6]/20">
        <div className="h-full rounded-full bg-[#c8b48a]" style={{ width: rank.progressPercent + '%' }} />
      </div>
      <p className="mt-2 text-sm opacity-80">
        {rank.nextTitle
          ? rank.pointsToNext + ' points to ' + rank.nextTitle
          : 'Top of the ladder. Legendary!'}
      </p>
    </div>
  )
}

export default RankProgress
