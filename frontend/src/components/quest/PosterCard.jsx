// PosterCard: who posted the quest, with a link to their profile.
function PosterCard({ quest }) {
  let course = 'Student'
  if (quest.posterProgram) {
    course = quest.posterProgram + (quest.posterYearLevel ? ' · Year ' + quest.posterYearLevel : '')
  }

  return (
    <a
      href={'#/profile/' + quest.posterId}
      className="flex items-center gap-3 rounded-2xl bg-[#fbf8f2] p-4 hover:bg-[#efe6d6]"
    >
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#7f8b6a] font-bold text-[#fbf8f2]">
        {quest.posterName[0]}
      </span>
      <span>
        <span className="block text-xs text-[#7f8b6a]">Quest giver</span>
        <span className="block font-semibold text-[#1f3a30]">{quest.posterName}</span>
        <span className="block text-xs text-[#6d7660]">{course} · see profile and reviews</span>
      </span>
    </a>
  )
}

export default PosterCard
