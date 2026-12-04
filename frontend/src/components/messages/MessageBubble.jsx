// MessageBubble: one message, mine or theirs, with "Seen" under my last one.
function MessageBubble({ message, isMine, showSeen }) {
  const time = new Date(message.sentAt).toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  })

  return (
    <li className={isMine ? 'flex flex-col items-end' : 'flex flex-col items-start'}>
      <p
        className={
          isMine
            ? 'max-w-[70%] rounded-2xl rounded-br-sm bg-[#1f3a30] px-4 py-2 text-[#f4efe6]'
            : 'max-w-[70%] rounded-2xl rounded-bl-sm bg-white px-4 py-2'
        }
      >
        {message.body}
      </p>
      <span className="mt-1 text-[11px] text-[#7f8b6a]">
        {time}
        {showSeen && ' · Seen'}
      </span>
    </li>
  )
}

export default MessageBubble
