// Quest Details page: GET /api/quests/{id}, your chats (to link the one about this quest)
// and your saved quests. Request!, Save, Edit, Cancel and Repost live in QuestActions.
// App gives it key={questId}, so opening another quest starts this page fresh.
import { useEffect, useState } from 'react'
import { CURRENT_USER_ID } from '../currentUser.js'
import { deleteJson, getJson, postJson } from '../utils/api.js'
import { statusLabel, shortDate } from '../utils/format.js'
import Doodle from '../components/Doodle.jsx'
import QuestFacts from '../components/quest/QuestFacts.jsx'
import PosterCard from '../components/quest/PosterCard.jsx'
import QuestActions from '../components/quest/QuestActions.jsx'
import ReportQuestButton from '../components/quest/ReportQuestButton.jsx'

function QuestDetails({ questId, me, onMeChange }) {
  const [quest, setQuest] = useState(null)
  const [chat, setChat] = useState(null) // your conversation about this quest, if any
  const [isSaved, setIsSaved] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [reloadCount, setReloadCount] = useState(0) // +1 reloads the page's data

  useEffect(() => {
    let ignore = false

    async function loadQuest() {
      try {
        const [questData, conversations, saved] = await Promise.all([
          getJson('/quests/' + questId),
          getJson('/messages/conversations?userId=' + CURRENT_USER_ID),
          getJson('/saved-quests?userId=' + CURRENT_USER_ID),
        ])
        if (!ignore) {
          setQuest(questData)
          setChat(conversations.find((c) => c.questId === questId) || null)
          setIsSaved(saved.some((s) => s.id === questId))
        }
      } catch (err) {
        if (!ignore) setError(err.message)
      }
      if (!ignore) setLoading(false)
    }

    loadQuest()
    return () => {
      ignore = true
    }
  }, [questId, reloadCount])

  async function handleRequest() {
    await postJson('/acceptances', { questId, adventurerId: CURRENT_USER_ID })
    setNotice('You accepted this quest! The quest giver pays the reward into escrow next. Say hi in the chat.')
    setReloadCount(reloadCount + 1)
    onMeChange(await getJson('/users/' + CURRENT_USER_ID)) // the energy meter in the top bar
  }

  async function handleCancel() {
    await postJson('/quests/' + questId + '/cancel', { userId: CURRENT_USER_ID })
    setNotice('Your quest was cancelled.')
    setReloadCount(reloadCount + 1)
  }

  async function handleToggleSave() {
    if (isSaved) {
      await deleteJson('/saved-quests?userId=' + CURRENT_USER_ID + '&questId=' + questId)
    } else {
      await postJson('/saved-quests', { userId: CURRENT_USER_ID, questId })
    }
    setIsSaved(!isSaved)
  }

  async function handleReport(reason) {
    await postJson('/reports', { reporterId: CURRENT_USER_ID, targetType: 'QUEST', targetId: questId, reason })
  }

  if (loading) return <p className="p-10 text-center text-[#7f8b6a]">Loading quest...</p>
  if (error) {
    return (
      <p className="p-10 text-center text-[#b83f45]">
        {error}. <a href="#/" className="underline">Back to the board</a>
      </p>
    )
  }

  const isMine = quest.posterId === CURRENT_USER_ID
  const isAdmin = me && me.role === 'ADMIN'

  return (
    <main className="mx-auto max-w-[1040px] p-4 md:p-10">
      <a href="#/" className="text-sm text-[#6d7660] hover:underline">
        ← Quest Board
      </a>

      <div className="mt-4 grid gap-8 md:grid-cols-[1fr_340px]">
        <section>
          <span className="rounded-full bg-[#c8b48a] px-3 py-1 text-xs font-bold text-[#1f3a30]">
            {statusLabel(quest.status)}
          </span>
          <h1 className="mt-3 font-display text-4xl leading-tight font-black text-[#1f3a30] uppercase">
            {quest.title}
          </h1>
          <p className="mt-1 text-sm text-[#7f8b6a]">Posted {shortDate(quest.createdAt)}</p>
          <p className="mt-5 text-lg leading-relaxed whitespace-pre-line">{quest.description}</p>

          {quest.photoUrls.length > 0 ? (
            <div className="mt-6 grid grid-cols-2 gap-3">
              {quest.photoUrls.map((url) => (
                <img key={url} src={url} alt="" className="aspect-square w-full rounded-2xl bg-[#7f8b6a] object-cover" />
              ))}
            </div>
          ) : (
            <div className="mt-6 grid h-48 w-48 place-items-center rounded-2xl bg-[#7f8b6a] text-[#fbf8f2] [&>svg]:h-[70%] [&>svg]:w-[70%]">
              <Doodle variant={quest.id % 2} />
            </div>
          )}
        </section>

        <aside className="flex flex-col gap-4">
          <QuestFacts quest={quest} />
          <PosterCard quest={quest} />

          {notice && <p className="rounded-2xl bg-[#1f3a30] p-4 text-sm text-[#f4efe6]">{notice}</p>}

          {chat && (
            <a
              href={'#/messages?quest=' + questId}
              className="rounded-2xl bg-[#c8b48a] px-4 py-3 text-center font-display font-black tracking-wide text-[#fbf8f2] uppercase hover:bg-[#b29c6e]"
            >
              Open chat with {chat.otherUserName.split(' ')[0]}
            </a>
          )}

          {!isAdmin && (
            <QuestActions
              quest={quest}
              me={me}
              isMine={isMine}
              isSaved={isSaved}
              onRequest={handleRequest}
              onCancel={handleCancel}
              onToggleSave={handleToggleSave}
            />
          )}

          {!isMine && !isAdmin && <ReportQuestButton onReport={handleReport} />}
        </aside>
      </div>
    </main>
  )
}

export default QuestDetails
