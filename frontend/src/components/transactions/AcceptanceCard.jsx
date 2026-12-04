// AcceptanceCard: one quest you're part of: your role, the other person, the steps and what you can do.
import { useState } from 'react'
import { peso } from '../../utils/format.js'
import AcceptanceSteps from './AcceptanceSteps.jsx'
import ReviewForm from './ReviewForm.jsx'

function AcceptanceCard({ item, onReview }) {
  const [isReviewing, setIsReviewing] = useState(false)
  const [notice, setNotice] = useState('')

  async function handleReview(rating, comment) {
    await onReview(item.acceptanceId, rating, comment)
    setIsReviewing(false)
    setNotice('Thanks! Your review is on ' + item.otherUserName + '’s profile.')
  }

  const roleText = item.isAdventurer ? 'You’re the adventurer' : 'You’re the quest giver'
  const otherRole = item.isAdventurer ? 'Quest giver' : 'Adventurer'

  return (
    <li className="rounded-2xl bg-[#fbf8f2] p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold tracking-wide text-[#7f8b6a] uppercase">{roleText}</p>
          <a href={'#/quests/' + item.questId} className="font-display text-xl font-black text-[#1f3a30] uppercase hover:underline">
            {item.questTitle}
          </a>
          <p className="text-sm text-[#6d7660]">
            {otherRole}:{' '}
            <a href={'#/profile/' + item.otherUserId} className="font-semibold underline">
              {item.otherUserName}
            </a>
            {item.questLocation && ' · ' + item.questLocation}
          </p>
        </div>
        <span className="rounded-full bg-[#1f3a30] px-3 py-1 font-bold text-[#f4efe6]">{peso(item.questReward)}</span>
      </div>

      <div className="mt-3">
        <AcceptanceSteps status={item.acceptanceStatus} />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <a
          href={'#/messages?quest=' + item.questId}
          className="rounded-full border border-[#1f3a30] px-4 py-1.5 text-sm font-semibold text-[#1f3a30] hover:bg-[#efe6d6]"
        >
          {item.closed ? 'Read chat' : 'Open chat'}
          {item.unreadCount > 0 && ' (' + item.unreadCount + ' new)'}
        </a>
        {item.acceptanceStatus === 'COMPLETED' && !isReviewing && !notice && (
          <button
            type="button"
            onClick={() => setIsReviewing(true)}
            className="rounded-full bg-[#c8b48a] px-4 py-1.5 text-sm font-semibold text-[#1f3a30] hover:bg-[#b29c6e]"
          >
            ★ Rate {item.otherUserName.split(' ')[0]}
          </button>
        )}
      </div>

      {isReviewing && (
        <ReviewForm otherUserName={item.otherUserName} onSubmit={handleReview} onCancel={() => setIsReviewing(false)} />
      )}
      {notice && <p className="mt-3 text-sm font-semibold text-[#1f3a30]">{notice}</p>}
    </li>
  )
}

export default AcceptanceCard
