// AcceptanceSteps: the escrow steps of one accepted quest, with the current one highlighted.
// Cancelled, refunded and disputed quests show a single label instead.
const STEPS = [
  { status: 'ACCEPTED', label: 'Accepted' },
  { status: 'FUNDED', label: 'Paid into escrow' },
  { status: 'DONE', label: 'Marked done' },
  { status: 'COMPLETED', label: 'Reward released' },
]

const OFF_TRACK = {
  DISPUTED: 'Disputed: an admin is deciding',
  CANCELLED: 'Cancelled',
  REFUNDED: 'Refunded',
}

function AcceptanceSteps({ status }) {
  if (OFF_TRACK[status]) {
    return (
      <p className="inline-block rounded-full bg-[#b83f45]/15 px-3 py-1 text-xs font-bold text-[#b83f45]">
        {OFF_TRACK[status]}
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
