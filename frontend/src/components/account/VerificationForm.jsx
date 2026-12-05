// VerificationForm: send a link to a photo of your CIT-U ID for an admin to check.
// File upload isn't in the backend yet, so this takes the photo's address.
import { useState } from 'react'

function VerificationForm({ onSubmit }) {
  const [photoUrl, setPhotoUrl] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await onSubmit(photoUrl.trim())
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl bg-[#fbf8f2] p-6">
      <label className="block font-semibold">
        Link to a photo of your CIT-U ID
        <input
          value={photoUrl}
          onChange={(e) => setPhotoUrl(e.target.value)}
          maxLength={500}
          placeholder="e.g. https://drive.google.com/... or /uploads/ids/25-1007-107.jpg"
          className="mt-2 block w-full rounded-lg border border-[#c8b48a] bg-white p-3 font-normal"
        />
      </label>
      <p className="mt-2 text-xs text-[#7f8b6a]">
        Make sure your name, photo and student number are easy to read.
      </p>
      {error && <p className="mt-3 text-sm text-[#b83f45]">{error}</p>}
      <button
        type="submit"
        disabled={busy || !photoUrl.trim()}
        className="mt-4 rounded-full bg-[#1f3a30] px-6 py-2.5 font-semibold text-[#f4efe6] disabled:opacity-40"
      >
        Send for checking
      </button>
    </form>
  )
}

export default VerificationForm
