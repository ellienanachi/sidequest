// PendingQuestCard: one pending quest (title, poster, reward, size, location, deadline).
import { useState } from 'react'
import { peso, titleCase, dateTime, statusLabel } from '../../../utils/format.js'
import ApproveButton from './ApproveButton.jsx'
import RejectForm from './RejectForm.jsx'

function PendingQuestCard({ quest, onApprove, onReject }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  // Runs approve or reject; on success the parent removes this card.
  async function run(action) {
    setBusy(true)
    setError('')
    try {
      await action()
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  const isPending = quest.status === 'PENDING'

  return (
    <li className="rounded-2xl bg-[#fbf8f2] p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-black text-[#1f3a30] uppercase">{quest.title}</h2>
          <p className="text-sm text-[#6d7660]">
            by{' '}
            <a href={'#/profile/' + quest.posterId} className="font-semibold underline">
              {quest.posterName}
            </a>{' '}
            · sent {dateTime(quest.createdAt)}
            {quest.repostedFromId && ' · repost of quest #' + quest.repostedFromId}
          </p>
        </div>
        <span className="rounded-full bg-[#1f3a30] px-3 py-1 font-bold text-[#f4efe6]">{peso(quest.reward)}</span>
      </div>

      <p className="mt-3 text-sm">{quest.description}</p>

      <div className="mt-3 flex flex-wrap gap-1.5 text-xs font-bold text-[#1f3a30]">
        <span className="rounded-full bg-[#efe6d6] px-2.5 py-0.5">{titleCase(quest.size)}</span>
        <span className="rounded-full bg-[#efe6d6] px-2.5 py-0.5">{quest.categoryName}</span>
        {quest.location && <span className="rounded-full bg-[#efe6d6] px-2.5 py-0.5">{quest.location}</span>}
        <span className="rounded-full bg-[#efe6d6] px-2.5 py-0.5">Due {dateTime(quest.deadline)}</span>
        {!isPending && <span className="rounded-full bg-[#b83f45]/15 px-2.5 py-0.5 text-[#b83f45]">{statusLabel(quest.status)}</span>}
      </div>

      {isPending && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <ApproveButton busy={busy} onApprove={() => run(() => onApprove(quest.id))} />
          <RejectForm busy={busy} onReject={(reason) => run(() => onReject(quest.id, reason))} />
        </div>
      )}
      {error && <p className="mt-2 text-sm text-[#b83f45]">{error}</p>}
    </li>
  )
}

export default PendingQuestCard
