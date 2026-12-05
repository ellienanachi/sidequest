// ChatWindow: the right side for the open chat (quest strip, messages, input).
import { useEffect, useRef } from 'react'
import { CURRENT_USER_ID } from '../../currentUser.js'
import QuestStrip from './QuestStrip.jsx'
import PrivacyNote from './PrivacyNote.jsx'
import MessageBubble from './MessageBubble.jsx'
import ChatEmpty from './ChatEmpty.jsx'
import ChatClosed from './ChatClosed.jsx'
import MessageInput from './MessageInput.jsx'
import ReportButton from './ReportButton.jsx'

function ChatWindow({ conversation, messages, loading, error, onSend, onReport }) {
  const bottomRef = useRef(null)

  // Scroll to the newest message whenever the messages change.
  useEffect(() => {
    if (bottomRef.current) bottomRef.current.scrollIntoView({ block: 'end' })
  }, [messages])

  if (!conversation) {
    return (
      <section className="flex items-center justify-center rounded-2xl bg-[#fbf8f2] p-6 text-[#7f8b6a]">
        Pick a chat on the left.
      </section>
    )
  }

  const myMessages = messages.filter((message) => message.senderId === CURRENT_USER_ID)
  const lastMine = myMessages[myMessages.length - 1]

  return (
    <section className="flex min-h-0 flex-col rounded-2xl bg-[#fbf8f2] p-5">
      <QuestStrip conversation={conversation} />
      <PrivacyNote
        otherUserId={conversation.otherUserId}
        otherUserName={conversation.otherUserName}
      />

      <div className="min-h-0 flex-1 overflow-y-auto py-4">
        {loading && <p className="text-sm text-[#7f8b6a]">Loading messages...</p>}
        {error && <p className="text-sm text-[#b83f45]">{error}</p>}
        {!loading && !error && messages.length === 0 && (
          <ChatEmpty otherUserName={conversation.otherUserName} />
        )}
        <ul className="flex flex-col gap-3">
          {messages.map((message) => (
            <MessageBubble
              key={message.id}
              message={message}
              isMine={message.senderId === CURRENT_USER_ID}
              showSeen={message === lastMine && message.readAt !== null}
            />
          ))}
        </ul>
        <div ref={bottomRef} />
      </div>

      <div key={conversation.questId}>
        {conversation.closed ? <ChatClosed /> : <MessageInput onSend={onSend} />}
        <ReportButton
          otherUserName={conversation.otherUserName}
          canDispute={conversation.acceptanceId !== null}
          onReport={onReport}
        />
      </div>
    </section>
  )
}

export default ChatWindow
