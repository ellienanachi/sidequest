// RankLadder: all six ranks (Recruit to Legend), with the current one highlighted.
// Same ladder as the backend's Rank enum. The API only sends the current and next rank.
const RANKS = [
  { level: 1, title: 'Recruit', minPoints: 0 },
  { level: 2, title: 'Page', minPoints: 30 },
  { level: 3, title: 'Squire', minPoints: 80 },
  { level: 4, title: 'Knight', minPoints: 160 },
  { level: 5, title: 'Champion', minPoints: 300 },
  { level: 6, title: 'Legend', minPoints: 500 },
]

function RankLadder({ currentLevel }) {
  return (
    <ol className="grid grid-cols-3 gap-2 sm:grid-cols-6">
      {RANKS.map((rank) => {
        let style = 'bg-[#fbf8f2] text-[#7f8b6a]'
        if (rank.level < currentLevel) style = 'bg-[#7f8b6a] text-[#fbf8f2]'
        if (rank.level === currentLevel) style = 'bg-[#1f3a30] text-[#f4efe6] ring-2 ring-[#c8b48a]'

        return (
          <li key={rank.level} className={'rounded-xl px-2 py-3 text-center ' + style}>
            <p className="text-sm font-bold">{rank.title}</p>
            <p className="text-[11px] opacity-80">{rank.minPoints}+ pts</p>
          </li>
        )
      })}
    </ol>
  )
}

export default RankLadder
