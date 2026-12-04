// ReportCard: one report (reporter, target, reason, status, date).
import { useState } from 'react'
import { dateTime, statusLabel } from '../../../utils/format.js'
import ReportTargetLink from './ReportTargetLink.jsx'
import ReportActions from './ReportActions.jsx'

const TYPE_LABELS = { QUEST: 'Quest', USER: 'User', ACCEPTANCE: 'Dispute' }

function ReportCard({ report, userNames, acceptances, onAction }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleAction(action) {
    setBusy(true)
    setError('')
    try {
      await onAction(report.id, action)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <li className="rounded-2xl bg-[#fbf8f2] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm">
          <span className="mr-2 rounded-full bg-[#c8b48a] px-2.5 py-0.5 text-xs font-bold text-[#1f3a30]">
            {TYPE_LABELS[report.targetType]}
          </span>
          <a href={'#/profile/' + report.reporterId} className="font-semibold hover:underline">
            {report.reporterName}
          </a>{' '}
          reported{' '}
          <ReportTargetLink
            targetType={report.targetType}
            targetId={report.targetId}
            userNames={userNames}
            acceptances={acceptances}
          />
        </p>
        <span className="text-xs text-[#7f8b6a]">
          #{report.id} · {dateTime(report.createdAt)} · {statusLabel(report.status)}
        </span>
      </div>
      <p className="mt-3 rounded-xl bg-[#efe6d6] px-4 py-3 text-sm">“{report.reason}”</p>
      <div className="mt-3">
        <ReportActions status={report.status} busy={busy} onAction={handleAction} />
        {error && <p className="mt-2 text-sm text-[#b83f45]">{error}</p>}
      </div>
    </li>
  )
}

export default ReportCard
