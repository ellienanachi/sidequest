// VerificationCard: one student ID check (name, student number, photo) with Approve and Reject.
import { useState } from 'react'
import { dateTime, statusLabel } from '../../../utils/format.js'

function VerificationCard({ verification, onDecide }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [photoBroken, setPhotoBroken] = useState(false)

  async function decide(action) {
    setBusy(true)
    setError('')
    try {
      await onDecide(verification.id, action)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  const isPending = verification.status === 'PENDING'

  return (
    <li className="flex flex-wrap gap-5 rounded-2xl bg-[#fbf8f2] p-5">
      <a
        href={verification.idPhotoUrl}
        target="_blank"
        rel="noreferrer"
        className="grid h-32 w-48 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#efe6d6] text-center text-xs text-[#7f8b6a]"
      >
        {photoBroken ? (
          // The sample data's photo links point to files that don't exist yet.
          <span className="p-3">
            No preview for this photo link
            <br />
            <span className="break-all">{verification.idPhotoUrl}</span>
          </span>
        ) : (
          <img
            src={verification.idPhotoUrl}
            alt={'Student ID of ' + verification.fullName}
            onError={() => setPhotoBroken(true)}
            className="h-full w-full object-cover"
          />
        )}
      </a>

      <div className="min-w-[200px] flex-1">
        <a href={'#/profile/' + verification.userId} className="text-lg font-semibold text-[#1f3a30] hover:underline">
          {verification.fullName}
        </a>
        <p className="text-sm">
          Student ID: <span className="font-mono font-semibold">{verification.studentId}</span>
        </p>
        <p className="mt-1 text-xs text-[#7f8b6a]">
          Sent {dateTime(verification.submittedAt)}
          {!isPending && ' · ' + statusLabel(verification.status) + ' ' + dateTime(verification.reviewedAt)}
        </p>

        {isPending && (
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => decide('approve')}
              className="rounded-full bg-[#1f3a30] px-5 py-2 text-sm font-semibold text-[#f4efe6] disabled:opacity-40"
            >
              The ID matches. Approve
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => decide('reject')}
              className="rounded-full px-5 py-2 text-sm font-semibold text-[#b83f45] hover:bg-[#b83f45]/10 disabled:opacity-40"
            >
              Reject (they can resend)
            </button>
          </div>
        )}
        {error && <p className="mt-2 text-sm text-[#b83f45]">{error}</p>}
      </div>
    </li>
  )
}

export default VerificationCard
