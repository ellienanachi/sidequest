// MessageInput: the text box and Send button.
import { useState } from 'react'

function MessageInput({ onSend }) {
  const [text, setText] = useState('')
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    const body = text.trim()
    if (!body) return

    try {
      await onSend(body)
      setText('')
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write a message..."
          maxLength={2000}
          className="flex-1 rounded-full border border-[#c8b48a] bg-white px-4 py-2 outline-none focus:border-[#1f3a30]"
        />
        <button
          type="submit"
          disabled={!text.trim()}
          className="rounded-full bg-[#1f3a30] px-5 py-2 font-semibold text-[#f4efe6] disabled:opacity-40"
        >
          Send
        </button>
      </div>
      {error && <p className="mt-2 text-sm text-[#b83f45]">{error}</p>}
    </form>
  )
}

export default MessageInput
