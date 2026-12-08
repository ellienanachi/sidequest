// QuestStrip: the quest this chat is about, shown at the top of the chat.
import { peso, statusLabel } from '../../utils/format.js'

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
          {/* The job's own status (requested, in progress...) says more than the quest's. */}
          {statusLabel(conversation.acceptanceStatus || conversation.questStatus)}
        </p>
      </div>
    </div>
  )
}

export default QuestStrip
