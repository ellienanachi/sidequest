// QuestStrip: the quest this chat is about, shown at the top of the chat.
import { peso, titleCase } from '../../utils/format.js'

function QuestStrip({ conversation }) {
  const deadline = new Date(conversation.questDeadline).toLocaleDateString([], {
    month: 'short',
    day: 'numeric',
  })

  return (
    <div className="flex items-center justify-between rounded-xl bg-[#1f3a30] px-4 py-3 text-[#f4efe6]">
      <div>
        <a href={'#/quests/' + conversation.questId} className="font-semibold hover:underline">
          {conversation.questTitle}
        </a>
        <p className="text-xs opacity-80">
          {conversation.questLocation} · Due {deadline}
        </p>
      </div>
      <div className="text-right">
        <p className="font-bold">{peso(conversation.questReward)}</p>
        <p className="text-xs opacity-80">
          {titleCase(conversation.questStatus.replace('_', ' '))}
        </p>
      </div>
    </div>
  )
}

export default QuestStrip
