// RatingSummary: average rating (null when there are no reviews) and review count.
import StarRating from '../StarRating.jsx'

function RatingSummary({ averageRating, reviewCount }) {
  if (averageRating === null) {
    return <p className="text-sm text-[#7f8b6a]">No ratings yet.</p>
  }

  return (
    <div className="flex items-center gap-3">
      <span className="font-display text-4xl font-black text-[#1f3a30]">{averageRating.toFixed(1)}</span>
      <div>
        <StarRating rating={averageRating} size="text-xl" />
        <p className="text-xs text-[#7f8b6a]">
          from {reviewCount} {reviewCount === 1 ? 'review' : 'reviews'}
        </p>
      </div>
    </div>
  )
}

export default RatingSummary
