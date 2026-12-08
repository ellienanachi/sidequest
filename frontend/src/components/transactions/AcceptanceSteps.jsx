// AcceptanceSteps: the steps of one request, with the current one highlighted.
// Declined and cancelled requests show a single label instead.
const STEPS = [
  { status: 'requested', label: 'Requested' },
  { status: 'accepted', label: 'Accepted' },
  { status: 'in_progress', label: 'Paid into escrow' },
  { status: 'completed', label: 'Reward released' },
]

const OFF_TRACK = {
  rejected: 'Declined',
  cancelled: 'Cancelled',
}

function AcceptanceSteps({ status, refunded }) {
  if (OFF_TRACK[status]) {
    return (
      <p className="inline-block rounded-full bg-[#b83f45]/15 px-3 py-1 text-xs font-bold text-[#b83f45]">
        {OFF_TRACK[status]}
        {refunded && ' · payment refunded'}
      </p>
    )
  }

  const current = STEPS.findIndex((step) => step.status === status)

  return (
    <ol className="flex flex-wrap items-center gap-1 text-xs font-semibold">
      {STEPS.map((step, index) => (
        <li key={step.status} className="flex items-center gap-1">
          <span
            className={
              index <= current
                ? 'rounded-full bg-[#1f3a30] px-2.5 py-1 text-[#f4efe6]'
                : 'rounded-full bg-[#efe6d6] px-2.5 py-1 text-[#7f8b6a]'
            }
          >
            {index < current ? '✓ ' : ''}
            {step.label}
          </span>
          {index < STEPS.length - 1 && <span className="text-[#c8b48a]">→</span>}
        </li>
      ))}
    </ol>
  )
}

export default AcceptanceSteps
