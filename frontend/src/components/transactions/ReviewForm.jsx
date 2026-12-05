// ReviewForm: rate the other person after a completed quest (1 to 5 stars and a comment).
import { useState } from 'react'
import StarRating from '../StarRating.jsx'

function ReviewForm({ otherUserName, onSubmit, onCancel }) {
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await onSubmit(rating, comment.trim())
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-3 rounded-xl bg-[#efe6d6] p-4">
      <p className="text-sm font-semibold">How was it working with {otherUserName}?</p>
      <div className="mt-1">
        <StarRating rating={rating} onChange={setRating} size="text-3xl" />
      </div>
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        maxLength={1000}
        rows={2}
        placeholder="Optional: what went well, what could be better"
        className="mt-2 block w-full rounded-lg border border-[#c8b48a] bg-white p-2 text-sm"
      />
      {error && <p className="mt-2 text-sm text-[#b83f45]">{error}</p>}
      <div className="mt-2 flex justify-end gap-2">
        <button type="button" onClick={onCancel} className="rounded-full px-4 py-1.5 text-sm hover:bg-[#fbf8f2]">
          Cancel
        </button>
        <button
          type="submit"
          disabled={busy || rating === 0}
          className="rounded-full bg-[#1f3a30] px-4 py-1.5 text-sm font-semibold text-[#f4efe6] disabled:opacity-40"
        >
          Post review
        </button>
      </div>
    </form>
  )
}

export default ReviewForm
