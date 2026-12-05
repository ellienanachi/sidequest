// ChatClosed: shown instead of the input when the chat is read-only (closed: true).
function ChatClosed() {
  return (
    <p className="rounded-xl bg-[#efe6d6] px-4 py-3 text-center text-sm text-[#6d7660]">
      This chat is closed because the quest was cancelled or refunded. You can still read it.
    </p>
  )
}

export default ChatClosed
