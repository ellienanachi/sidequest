// ConversationList: the left column, one ConversationItem per chat.
import ConversationItem from './ConversationItem.jsx'

function ConversationList({ conversations, openQuestId, onOpen }) {
  if (conversations.length === 0) {
    return (
      <p className="text-sm text-[#7f8b6a]">
        No chats yet. A chat starts when someone accepts your quest, or you accept one.
      </p>
    )
  }

  return (
    <ul className="flex flex-col gap-2">
      {conversations.map((conversation) => (
        <ConversationItem
          key={conversation.questId}
          conversation={conversation}
          isOpen={conversation.questId === openQuestId}
          onOpen={onOpen}
        />
      ))}
    </ul>
  )
}

export default ConversationList
