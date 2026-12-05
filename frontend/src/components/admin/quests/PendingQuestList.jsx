// PendingQuestList: one PendingQuestCard per quest waiting for approval, oldest first.
import PendingQuestCard from './PendingQuestCard.jsx'

function PendingQuestList({ quests, emptyText, onApprove, onReject }) {
  if (quests.length === 0) {
    return (
      <p className="rounded-2xl border-2 border-dashed border-[#c8b48a] p-10 text-center text-[#7f8b6a]">{emptyText}</p>
    )
  }

  return (
    <ul className="flex flex-col gap-3">
      {quests.map((quest) => (
        <PendingQuestCard key={quest.id} quest={quest} onApprove={onApprove} onReject={onReject} />
      ))}
    </ul>
  )
}

export default PendingQuestList
