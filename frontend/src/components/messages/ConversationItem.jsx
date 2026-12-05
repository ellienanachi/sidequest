// ConversationItem: one chat in the list (other person, quest title, last message, unread badge).
function ConversationItem({ conversation, isOpen, onOpen }) {
  return (
    <li>
      <button
        type="button"
        onClick={() => onOpen(conversation.questId)}
        className={
          isOpen
            ? 'w-full rounded-xl bg-[#1f3a30] p-3 text-left text-[#f4efe6]'
            : 'w-full rounded-xl bg-white p-3 text-left hover:bg-[#efe6d6]'
        }
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-semibold">{conversation.otherUserName}</span>
          {conversation.unreadCount > 0 && (
            <span className="rounded-full bg-[#c8b48a] px-2 text-xs font-bold text-[#1f3a30]">
              {conversation.unreadCount}
            </span>
          )}
        </div>
        <p className="text-xs opacity-70">{conversation.questTitle}</p>
        <p className="truncate text-sm">{conversation.lastMessage || 'No messages yet'}</p>
        {conversation.closed && <p className="text-xs font-semibold">Closed</p>}
      </button>
    </li>
  )
}

export default ConversationItem
