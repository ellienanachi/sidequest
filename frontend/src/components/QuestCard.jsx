import Doodle from './Doodle.jsx'
import { peso, shortName, titleCase, shortDate } from '../utils/format.js'

// One quest on the board.
// It gets everything it shows through the "quest" prop, so the same component
// can draw any quest: <QuestCard quest={someQuest} />
function QuestCard({ quest }) {
  return (
    <article className="flex min-w-0 gap-5">
      {/* Alternate the art: even ids get the star, odd ids the smiley. */}
      <div className="grid aspect-[1/1.08] w-28 shrink-0 place-items-center self-start rounded-2xl bg-[#7f8b6a] text-[#fbf8f2] sm:w-40 [&>svg]:h-[70%] [&>svg]:w-[70%]">
        <Doodle variant={quest.id % 2} />
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <h3 className="font-display text-lg leading-tight font-black text-[#1f3a30] uppercase sm:text-xl">
          {quest.title}
        </h3>
        <a href={'#/profile/' + quest.posterId} className="mt-1 text-sm hover:underline">
          {shortName(quest.posterName)}
        </a>
        <p className="line-clamp-2 text-sm leading-snug text-[#6d7660]">{quest.description}</p>

        <div className="mt-2 mb-3 flex flex-wrap gap-1.5 text-xs font-bold">
          <span className="rounded-full bg-[#1f3a30] px-2.5 py-0.5 text-[#f4efe6]">{peso(quest.reward)}</span>
          <span className="rounded-full bg-[#efe6d6] px-2.5 py-0.5 text-[#1f3a30]">{titleCase(quest.size)}</span>
          <span className="rounded-full bg-[#efe6d6] px-2.5 py-0.5 text-[#1f3a30]">{quest.categoryName}</span>
          {/* Only show the location tag when the quest has one. */}
          {quest.location && (
            <span className="rounded-full bg-[#efe6d6] px-2.5 py-0.5 text-[#1f3a30]">{quest.location}</span>
          )}
          <span className="rounded-full bg-[#efe6d6] px-2.5 py-0.5 text-[#1f3a30]">
            Due {shortDate(quest.deadline)}
          </span>
        </div>

        <a
          href={'#/quests/' + quest.id}
          className="mt-auto rounded-2xl bg-[#c8b48a] px-4 py-3 text-center font-display text-base font-black tracking-wide text-[#fbf8f2] uppercase hover:bg-[#b29c6e]"
        >
          See more
        </a>
      </div>
    </article>
  )
}

export default QuestCard
