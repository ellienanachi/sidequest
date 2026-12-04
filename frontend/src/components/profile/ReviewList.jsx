// ReviewList: one ReviewCard per review, newest first.
import ReviewCard from './ReviewCard.jsx'

function ReviewList({ reviews }) {
  if (reviews.length === 0) {
    return <p className="text-sm text-[#7f8b6a]">No reviews yet. They show up after a quest is completed.</p>
  }

  return (
    <ul className="flex flex-col gap-3">
      {reviews.map((review) => (
        <ReviewCard key={review.id} review={review} />
      ))}
    </ul>
  )
}

export default ReviewList
