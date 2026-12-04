// ReportQuestButton: "Report this quest" with a reason box, for quests that break the rules.
import { useState } from 'react'

function ReportQuestButton({ onReport }) {
  const [isOpen, setIsOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    try {
      await onReport(reason.trim())
      setNotice('Report sent. An admin will look at it.')
      setReason('')
      setError('')
      setIsOpen(false)
    } catch (err) {
      setError(err.message)
    }
  }

  if (!isOpen) {
    return (
      <div>
        {notice && <p className="mb-1 text-sm text-[#6d7660]">{notice}</p>}
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="text-sm text-[#b83f45] underline"
        >
          Report this quest
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl bg-[#fbf8f2] p-4">
      <label className="block text-sm font-semibold">
        What’s wrong with this quest?
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          maxLength={1000}
          rows={3}
          placeholder="e.g. It asks for answers to a graded exam"
          className="mt-1 block w-full rounded-lg border border-[#c8b48a] bg-white p-2 font-normal"
        />
      </label>
      {error && <p className="mt-2 text-sm text-[#b83f45]">{error}</p>}
      <div className="mt-3 flex justify-end gap-2">
        <button type="button" onClick={() => setIsOpen(false)} className="rounded-full px-4 py-2 text-sm hover:bg-[#efe6d6]">
          Cancel
        </button>
        <button
          type="submit"
          disabled={!reason.trim()}
          className="rounded-full bg-[#b83f45] px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
        >
          Send report
        </button>
      </div>
    </form>
  )
}

export default ReportQuestButton
