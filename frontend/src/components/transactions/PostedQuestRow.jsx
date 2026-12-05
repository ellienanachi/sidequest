// PostedQuestRow: one quest you posted, with its board status and what you can do with it.
import { peso, shortDate, statusLabel } from '../../utils/format.js'

const STATUS_NOTE = {
  PENDING: 'Waiting for an admin',
  OPEN: 'On the Quest Board',
  IN_PROGRESS: 'Someone accepted it',
  COMPLETED: 'Done',
  CANCELLED: 'Cancelled',
  REJECTED: 'Rejected by an admin',
  EXPIRED: 'Deadline passed',
}

function PostedQuestRow({ quest }) {
  const canEdit = quest.status === 'PENDING' || quest.status === 'OPEN'
  const canRepost = ['COMPLETED', 'EXPIRED', 'CANCELLED'].includes(quest.status)

  return (
    <li className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#fbf8f2] px-5 py-4">
      <div className="min-w-0">
        <a href={'#/quests/' + quest.id} className="font-display font-black text-[#1f3a30] uppercase hover:underline">
          {quest.title}
        </a>
        <p className="text-sm text-[#6d7660]">
          {peso(quest.reward)} · due {shortDate(quest.deadline)} · {STATUS_NOTE[quest.status] || statusLabel(quest.status)}
        </p>
      </div>
      <div className="flex gap-2">
        {canEdit && (
          <a href={'#/post?edit=' + quest.id} className="rounded-full border border-[#1f3a30] px-4 py-1.5 text-sm font-semibold text-[#1f3a30] hover:bg-[#efe6d6]">
            Edit
          </a>
        )}
        {canRepost && (
          <a href={'#/post?repost=' + quest.id} className="rounded-full bg-[#c8b48a] px-4 py-1.5 text-sm font-semibold text-[#1f3a30] hover:bg-[#b29c6e]">
            Repost
          </a>
        )}
      </div>
    </li>
  )
}

export default PostedQuestRow
