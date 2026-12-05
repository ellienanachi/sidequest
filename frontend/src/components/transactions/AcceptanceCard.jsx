// AcceptanceCard: one quest you're part of: your role, the other person, the escrow steps,
// and the next thing you can do (pay, mark done, confirm, cancel, rate).
import { useState } from 'react'
import { CURRENT_USER_ID } from '../../currentUser.js'
import { peso } from '../../utils/format.js'
import AcceptanceSteps from './AcceptanceSteps.jsx'
import PayForm from './PayForm.jsx'
import ReviewForm from './ReviewForm.jsx'

const BUTTON = 'rounded-full bg-[#c8b48a] px-4 py-1.5 text-sm font-semibold text-[#1f3a30] hover:bg-[#b29c6e] disabled:opacity-50'
const OUTLINE = 'rounded-full border border-[#1f3a30] px-4 py-1.5 text-sm font-semibold text-[#1f3a30] hover:bg-[#efe6d6]'

// What the person viewing the card should do next, in plain words.
function nextStep(item, isAdventurer) {
  switch (item.status) {
    case 'ACCEPTED':
      return isAdventurer
        ? 'Waiting for ' + item.posterName.split(' ')[0] + ' to pay the reward into escrow.'
        : 'Pay the reward into escrow so ' + item.adventurerName.split(' ')[0] + ' can start.'
    case 'FUNDED':
      return isAdventurer
        ? 'The reward is safe in escrow. Do the quest, then mark it done.'
        : 'Your payment is held in escrow until you confirm the work.'
    case 'DONE':
      return isAdventurer
        ? 'Waiting for ' + item.posterName.split(' ')[0] + ' to confirm and release your reward.'
        : item.adventurerName.split(' ')[0] + ' says it’s done. Confirm to release the reward, or report a problem in the chat.'
    case 'COMPLETED':
      return isAdventurer
        ? peso(item.adventurerPayout) + ' was released to you (after the 10% guild fee).'
        : 'Done! The reward was released.'
    case 'REFUNDED':
      return 'Cancelled after payment, so the reward was refunded to the quest giver.'
    default:
      return ''
  }
}

function AcceptanceCard({ item, onAction, onReview }) {
  const [paying, setPaying] = useState(false)
  const [reviewing, setReviewing] = useState(false)
  const [confirmingCancel, setConfirmingCancel] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const isAdventurer = item.adventurerId === CURRENT_USER_ID
  const otherName = isAdventurer ? item.posterName : item.adventurerName
  const otherId = isAdventurer ? item.posterId : item.adventurerId
  const reviewed = item.reviewedBy.includes(CURRENT_USER_ID)
  const closed = item.status === 'CANCELLED' || item.status === 'REFUNDED'
  const canCancel = item.status === 'ACCEPTED' || item.status === 'FUNDED'

  async function run(action, body) {
    setBusy(true)
    setError('')
    try {
      await onAction(item.id, action, body)
    } catch (err) {
      setError(err.message)
    }
    setBusy(false)
  }

  async function handlePay(method) {
    await onAction(item.id, 'fund', { method })
    setPaying(false)
  }

  async function handleReview(rating, comment) {
    await onReview(item.id, rating, comment)
    setReviewing(false)
  }

  return (
    <li className="rounded-2xl bg-[#fbf8f2] p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold tracking-wide text-[#7f8b6a] uppercase">
            {isAdventurer ? 'You’re the adventurer' : 'You’re the quest giver'}
          </p>
          <a href={'#/quests/' + item.questId} className="font-display text-xl font-black text-[#1f3a30] uppercase hover:underline">
            {item.questTitle}
          </a>
          <p className="text-sm text-[#6d7660]">
            {isAdventurer ? 'Quest giver' : 'Adventurer'}:{' '}
            <a href={'#/profile/' + otherId} className="font-semibold underline">
              {otherName}
            </a>
            {item.paymentMethod && ' · paid with ' + item.paymentMethod.replace('_', ' ')}
          </p>
        </div>
        <span className="rounded-full bg-[#1f3a30] px-3 py-1 font-bold text-[#f4efe6]">{peso(item.reward)}</span>
      </div>

      <div className="mt-3">
        <AcceptanceSteps status={item.status} />
      </div>
      {nextStep(item, isAdventurer) && <p className="mt-2 text-sm text-[#1f3a30]">{nextStep(item, isAdventurer)}</p>}

      <div className="mt-4 flex flex-wrap gap-2">
        {!isAdventurer && item.status === 'ACCEPTED' && !paying && (
          <button type="button" onClick={() => setPaying(true)} className={BUTTON}>
            Pay {peso(item.reward)} into escrow
          </button>
        )}
        {isAdventurer && item.status === 'FUNDED' && (
          <button type="button" disabled={busy} onClick={() => run('done')} className={BUTTON}>
            Mark as done
          </button>
        )}
        {!isAdventurer && item.status === 'DONE' && (
          <button type="button" disabled={busy} onClick={() => run('confirm')} className={BUTTON}>
            Confirm and release {peso(item.reward)}
          </button>
        )}
        {item.status === 'COMPLETED' && !reviewed && !reviewing && (
          <button type="button" onClick={() => setReviewing(true)} className={BUTTON}>
            ★ Rate {otherName.split(' ')[0]}
          </button>
        )}
        {item.status === 'COMPLETED' && reviewed && (
          <span className="px-2 py-1.5 text-sm text-[#7f8b6a]">✓ You rated {otherName.split(' ')[0]}</span>
        )}
        <a href={'#/messages?quest=' + item.questId} className={OUTLINE}>
          {closed ? 'Read chat' : 'Open chat'}
        </a>
        {canCancel && !confirmingCancel && (
          <button type="button" onClick={() => setConfirmingCancel(true)} className="rounded-full px-3 py-1.5 text-sm text-[#b83f45] hover:bg-[#b83f45]/10">
            {isAdventurer ? 'Back out' : 'Cancel quest'}
          </button>
        )}
      </div>

      {confirmingCancel && canCancel && (
        <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl bg-[#b83f45]/10 p-3 text-sm">
          <span>
            {isAdventurer ? 'The quest goes back on the board for someone else.' : 'The quest is cancelled.'}
            {item.status === 'FUNDED' && ' The payment is refunded.'} Energy you spent isn’t refunded.
          </span>
          <button type="button" disabled={busy} onClick={() => run('cancel')} className="rounded-full bg-[#b83f45] px-4 py-1.5 font-semibold text-white">
            Yes, {isAdventurer ? 'back out' : 'cancel'}
          </button>
          <button type="button" onClick={() => setConfirmingCancel(false)} className="rounded-full px-3 py-1.5 hover:bg-[#fbf8f2]">
            Keep it
          </button>
        </div>
      )}

      {paying && <PayForm amount={item.reward} buttonLabel="Pay into escrow" onPay={handlePay} onCancel={() => setPaying(false)} />}
      {reviewing && <ReviewForm otherUserName={otherName} onSubmit={handleReview} onCancel={() => setReviewing(false)} />}
      {error && <p className="mt-3 text-sm text-[#b83f45]">{error}</p>}
    </li>
  )
}

export default AcceptanceCard
