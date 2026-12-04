// VerificationStatusCard: where your student ID check is (waiting, approved or rejected).
import { dateTime } from '../../utils/format.js'

const LOOKS = {
  PENDING: {
    title: 'Waiting for an admin',
    text: 'An admin will compare your photo with your student ID. You can browse quests in the meantime.',
    style: 'bg-[#c8b48a] text-[#1f3a30]',
  },
  APPROVED: {
    title: 'You’re verified!',
    text: 'Your profile now shows the Verified CIT-U student badge.',
    style: 'bg-[#1f3a30] text-[#f4efe6]',
  },
  REJECTED: {
    title: 'Your last photo was rejected',
    text: 'It may have been blurry or cut off. Send a clearer one below.',
    style: 'bg-[#b83f45] text-white',
  },
}

function VerificationStatusCard({ verification }) {
  const look = LOOKS[verification.status]

  return (
    <div className={'rounded-2xl p-6 ' + look.style}>
      <p className="font-display text-2xl font-black">{look.title}</p>
      <p className="mt-1 text-sm opacity-90">{look.text}</p>
      <p className="mt-3 text-xs opacity-75">
        Student ID {verification.studentId} · sent {dateTime(verification.submittedAt)}
        {verification.reviewedAt && ' · checked ' + dateTime(verification.reviewedAt)}
      </p>
    </div>
  )
}

export default VerificationStatusCard
