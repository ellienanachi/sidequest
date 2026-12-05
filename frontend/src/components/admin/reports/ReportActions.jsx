// ReportActions: the Review, Resolve and Dismiss buttons for one report.
// Only the next steps are shown: an OPEN report can be reviewed, resolved or dismissed,
// one UNDER_REVIEW can only be resolved or dismissed, and finished ones have no buttons.
const BUTTON = 'rounded-full px-4 py-1.5 text-sm font-semibold disabled:opacity-40'

function ReportActions({ status, busy, onAction }) {
  if (status === 'RESOLVED' || status === 'DISMISSED') return null

  return (
    <div className="flex flex-wrap gap-2">
      {status === 'OPEN' && (
        <button
          type="button"
          disabled={busy}
          onClick={() => onAction('review')}
          className={BUTTON + ' border border-[#1f3a30] text-[#1f3a30] hover:bg-[#efe6d6]'}
        >
          Start review
        </button>
      )}
      <button
        type="button"
        disabled={busy}
        onClick={() => onAction('resolve')}
        className={BUTTON + ' bg-[#1f3a30] text-[#f4efe6] hover:bg-[#2c5143]'}
      >
        Resolve
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={() => onAction('dismiss')}
        className={BUTTON + ' text-[#b83f45] hover:bg-[#b83f45]/10'}
      >
        Dismiss
      </button>
    </div>
  )
}

export default ReportActions
