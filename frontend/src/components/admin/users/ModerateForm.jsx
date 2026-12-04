// ModerateForm: Suspend or Ban with a reason (required, up to 250 characters).
// canSuspend is false for someone already suspended: they can only be banned.
import { useState } from 'react'

function ModerateForm({ canSuspend, busy, onModerate }) {
  const [action, setAction] = useState(null) // null, 'suspend' or 'ban'
  const [reason, setReason] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    onModerate(action, reason.trim())
  }

  if (!action) {
    return (
      <div className="flex gap-2">
        {canSuspend && (
          <button
            type="button"
            disabled={busy}
            onClick={() => setAction('suspend')}
            className="rounded-full border border-[#b83f45] px-4 py-1.5 text-sm font-semibold text-[#b83f45] hover:bg-[#b83f45]/10 disabled:opacity-40"
          >
            Suspend
          </button>
        )}
        <button
          type="button"
          disabled={busy}
          onClick={() => setAction('ban')}
          className="rounded-full bg-[#b83f45] px-4 py-1.5 text-sm font-semibold text-white disabled:opacity-40"
        >
          Ban
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <label className="block text-sm font-semibold">
        Why {action === 'ban' ? 'ban' : 'suspend'} them?
        <input
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          maxLength={250}
          placeholder="e.g. Kept asking adventurers to do graded work after a warning"
          className="mt-1 block w-full rounded-lg border border-[#c8b48a] bg-white p-2 font-normal"
        />
      </label>
      <div className="mt-2 flex justify-end gap-2">
        <button type="button" onClick={() => setAction(null)} className="rounded-full px-4 py-1.5 text-sm hover:bg-[#efe6d6]">
          Cancel
        </button>
        <button
          type="submit"
          disabled={busy || !reason.trim()}
          className="rounded-full bg-[#b83f45] px-4 py-1.5 text-sm font-semibold text-white disabled:opacity-40"
        >
          {action === 'ban' ? 'Ban' : 'Suspend'} account
        </button>
      </div>
    </form>
  )
}

export default ModerateForm
