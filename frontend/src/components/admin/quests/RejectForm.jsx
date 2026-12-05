// RejectForm: the reason box (required, up to 250 characters) and Reject button.
// The reason is sent to the quest giver, so it is written for them.
import { useState } from 'react'

function RejectForm({ busy, onReject }) {
  const [isOpen, setIsOpen] = useState(false)
  const [reason, setReason] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    onReject(reason.trim())
  }

  if (!isOpen) {
    return (
      <button
        type="button"
        disabled={busy}
        onClick={() => setIsOpen(true)}
        className="rounded-full px-5 py-2 text-sm font-semibold text-[#b83f45] hover:bg-[#b83f45]/10 disabled:opacity-40"
      >
        Reject...
      </button>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="mt-3 w-full">
      <label className="block text-sm font-semibold">
        Why? The quest giver will see this.
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          maxLength={250}
          rows={2}
          placeholder="e.g. Asking for answers to a graded exam isn't allowed"
          className="mt-1 block w-full rounded-lg border border-[#c8b48a] bg-white p-2 font-normal"
        />
      </label>
      <div className="mt-2 flex items-center justify-end gap-2">
        <span className="mr-auto text-xs text-[#7f8b6a]">{reason.length}/250</span>
        <button type="button" onClick={() => setIsOpen(false)} className="rounded-full px-4 py-2 text-sm hover:bg-[#efe6d6]">
          Cancel
        </button>
        <button
          type="submit"
          disabled={busy || !reason.trim()}
          className="rounded-full bg-[#b83f45] px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
        >
          Reject and refund energy
        </button>
      </div>
    </form>
  )
}

export default RejectForm
