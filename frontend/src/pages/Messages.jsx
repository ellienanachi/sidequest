// Messages page: the only part of this page that fetches. Uses the /api/messages endpoints and POST /api/reports.
// #/messages?quest=9 opens the chat about quest 9 straight away.
import { useEffect, useState } from 'react'
import { CURRENT_USER_ID } from '../currentUser.js'
import { getJson, postJson } from '../utils/api.js'
import ConversationList from '../components/messages/ConversationList.jsx'
import ChatWindow from '../components/messages/ChatWindow.jsx'

function Messages({ initialQuestId }) {
  const [conversations, setConversations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [openQuestId, setOpenQuestId] = useState(initialQuestId)
  const [messages, setMessages] = useState([])
  const [chatLoading, setChatLoading] = useState(initialQuestId !== null)
  const [chatError, setChatError] = useState('')

  // 1. Load the conversation list once, when the page first shows.
  useEffect(() => {
    let ignore = false

    async function loadConversations() {
      try {
        const data = await getJson('/messages/conversations?userId=' + CURRENT_USER_ID)
        if (!ignore) setConversations(data)
      } catch (err) {
        if (!ignore) setError(err.message)
      }
      if (!ignore) setLoading(false)
    }

    loadConversations()
    return () => {
      ignore = true
    }
  }, [])

  // 2. Load the open chat every time openQuestId changes.
  useEffect(() => {
    if (openQuestId === null) return
    let ignore = false

    async function loadChat() {
      try {
        const thread = await getJson(
          '/messages?questId=' + openQuestId + '&userId=' + CURRENT_USER_ID
        )
        if (!ignore) setMessages(thread)

        // Opening the chat marks the other person's messages as read.
        await postJson('/messages/read', { questId: openQuestId, userId: CURRENT_USER_ID })
        if (!ignore) {
          setConversations((current) =>
            current.map((conversation) =>
              conversation.questId === openQuestId
                ? { ...conversation, unreadCount: 0 }
                : conversation
            )
          )
        }
      } catch (err) {
        if (!ignore) setChatError(err.message)
      }
      if (!ignore) setChatLoading(false)
    }

    loadChat()
    return () => {
      ignore = true
    }
  }, [openQuestId])

  function handleOpen(questId) {
    if (questId === openQuestId) return
    setOpenQuestId(questId)
    setMessages([])
    setChatError('')
    setChatLoading(true)
    window.history.replaceState(null, '', '#/messages?quest=' + questId)
  }

  async function handleSend(body) {
    const message = await postJson('/messages', {
      questId: openQuestId,
      senderId: CURRENT_USER_ID,
      body,
    })
    setMessages([...messages, message])
    setConversations(
      conversations.map((conversation) =>
        conversation.questId === openQuestId
          ? { ...conversation, lastMessage: message.body, lastSentAt: message.sentAt }
          : conversation
      )
    )
  }

  const openConversation = conversations.find(
    (conversation) => conversation.questId === openQuestId
  )

  async function handleReport(targetType, reason) {
    let targetId = openConversation.otherUserId
    if (targetType === 'QUEST') targetId = openQuestId
    if (targetType === 'ACCEPTANCE') targetId = openConversation.acceptanceId
    await postJson('/reports', { reporterId: CURRENT_USER_ID, targetType, targetId, reason })
  }

  return (
    <main className="mx-auto grid max-w-[1240px] grid-cols-1 gap-4 p-4 md:h-[calc(100vh-76px)] md:grid-cols-[320px_1fr] md:p-6">
      <aside className="max-h-72 min-h-0 overflow-y-auto rounded-2xl bg-[#fbf8f2] p-5 md:max-h-none">
        <h1 className="mb-5 font-display text-3xl font-black text-[#1f3a30]">MESSAGES</h1>
        {loading && <p className="text-sm text-[#7f8b6a]">Loading chats...</p>}
        {error && <p className="text-sm text-[#b83f45]">{error}</p>}
        {!loading && !error && (
          <ConversationList
            conversations={conversations}
            openQuestId={openQuestId}
            onOpen={handleOpen}
          />
        )}
      </aside>

      <ChatWindow
        conversation={openConversation}
        messages={messages}
        loading={chatLoading}
        error={chatError}
        onSend={handleSend}
        onReport={handleReport}
      />
    </main>
  )
}

export default Messages
