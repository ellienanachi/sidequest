// ChatEmpty: shown when a chat has no messages yet.
function ChatEmpty({ otherUserName }) {
  return (
    <p className="py-8 text-center text-sm text-[#7f8b6a]">
      No messages yet. Say hi to {otherUserName}!
    </p>
  )
}

export default ChatEmpty
