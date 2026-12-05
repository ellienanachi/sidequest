// ReportButton: "Report a problem" for the other person, this quest, or a dispute about the job.
import { useState } from 'react'

function ReportButton({ otherUserName, canDispute, onReport }) {
  const [isOpen, setIsOpen] = useState(false)
  const [targetType, setTargetType] = useState('USER')
  const [reason, setReason] = useState('')
  const [notice, setNotice] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    try {
      await onReport(targetType, reason.trim())
      setNotice('Report sent. An admin will look at it.')
      setReason('')
      setIsOpen(false)
    } catch (err) {
      setNotice(err.message)
    }
  }

  function handleOpenForm() {
    setNotice('')
    setIsOpen(true)
  }

  if (!isOpen) {
    return (
      <div className="mt-3 text-right">
        {notice && <p className="text-xs text-[#6d7660]">{notice}</p>}
        <button
          type="button"
          onClick={handleOpenForm}
          className="cursor-pointer text-xs text-[#b83f45] underline"
        >
          Report a problem
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="mt-3 rounded-xl bg-[#fbf8f2] p-4">
      <label className="block text-sm font-semibold">
        What do you want to report?
        <select
          value={targetType}
          onChange={(e) => setTargetType(e.target.value)}
          className="mt-1 block w-full rounded-lg border border-[#c8b48a] bg-white p-2 font-normal"
        >
          <option value="USER">{otherUserName}</option>
          <option value="QUEST">This quest</option>
          {canDispute && <option value="ACCEPTANCE">A dispute about this job (payment, work)</option>}
        </select>
      </label>
      <label className="mt-3 block text-sm font-semibold">
        Reason
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          maxLength={1000}
          rows={3}
          className="mt-1 block w-full rounded-lg border border-[#c8b48a] bg-white p-2 font-normal"
          placeholder="Tell the admin what happened"
        />
      </label>
      {notice && <p className="mt-2 text-sm text-[#b83f45]">{notice}</p>}
      <div className="mt-3 flex justify-end gap-2">
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="rounded-full px-4 py-2 text-sm hover:bg-[#efe6d6]"
        >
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

export default ReportButton
