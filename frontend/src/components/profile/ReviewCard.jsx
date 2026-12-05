// ReviewCard: one review (reviewer, stars, comment, quest title, date).
import StarRating from '../StarRating.jsx'
import { shortDate } from '../../utils/format.js'

function ReviewCard({ review }) {
  return (
    <li className="rounded-xl bg-[#fbf8f2] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <a href={'#/profile/' + review.reviewerId} className="font-semibold text-[#1f3a30] hover:underline">
          {review.reviewerName}
        </a>
        <StarRating rating={review.rating} />
      </div>
      {review.comment && <p className="mt-2 text-sm">{review.comment}</p>}
      <p className="mt-2 text-xs text-[#7f8b6a]">
        <a href={'#/quests/' + review.questId} className="hover:underline">
          {review.questTitle}
        </a>{' '}
        · {shortDate(review.createdAt)}
      </p>
    </li>
  )
}

export default ReviewCard
