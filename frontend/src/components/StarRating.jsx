// StarRating: 1 to 5 stars. Shared, so other pages can use it too (RatingSummary, ReviewCard, Sean's userRating).
// With onChange the stars become buttons, so the same component works in the review form.
const STARS = [1, 2, 3, 4, 5]

function StarRating({ rating, onChange, size = 'text-base' }) {
  const filled = Math.round(rating || 0)

  return (
    <span className={'inline-flex gap-0.5 ' + size} aria-label={filled + ' out of 5 stars'}>
      {STARS.map((star) => {
        const color = star <= filled ? 'text-[#c8b48a]' : 'text-[#c8b48a]/30'
        if (!onChange) {
          return (
            <span key={star} className={color}>
              ★
            </span>
          )
        }
        return (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            aria-label={star === 1 ? '1 star' : star + ' stars'}
            className={color + ' hover:scale-110'}
          >
            ★
          </button>
        )
      })}
    </span>
  )
}

export default StarRating
