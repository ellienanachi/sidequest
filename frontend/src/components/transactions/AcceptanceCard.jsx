// AcceptanceCard: one request you're part of: your role, the other person, the escrow steps,
// and the next thing you can do (accept, pay, confirm, cancel, rate).
import { useState } from 'react'
import { peso } from '../../utils/format.js'
import AcceptanceSteps from './AcceptanceSteps.jsx'
import PayForm from './PayForm.jsx'
import ReviewForm from './ReviewForm.jsx'

const BUTTON = 'rounded-full bg-[#c8b48a] px-4 py-1.5 text-sm font-semibold text-[#1f3a30] hover:bg-[#b29c6e] disabled:opacity-50'
const OUTLINE = 'rounded-full border border-[#1f3a30] px-4 py-1.5 text-sm font-semibold text-[#1f3a30] hover:bg-[#efe6d6] disabled:opacity-50'

// A chat opens once the quest giver accepts the request.
const HAS_CHAT = ['accepted', 'in_progress', 'completed', 'cancelled']

// What the person viewing the card should do next, in plain words.
function nextStep(item) {
  const poster = item.posterName.split(' ')[0]
  const adventurer = item.adventurerName.split(' ')[0]
  switch (item.status) {
    case 'requested':
      return item.isAdventurer
        ? 'Waiting for ' + poster + ' to accept your request.'
        : adventurer + ' wants to do this quest. Accept to let them, or decline.'
    case 'accepted':
      return item.isAdventurer
        ? 'Accepted! Waiting for ' + poster + ' to pay the reward into escrow.'
        : 'Pay the reward into escrow so ' + adventurer + ' can start.'
    case 'in_progress':
      return item.isAdventurer
        ? 'The reward is safe in escrow. Do the quest, then tell ' + poster + ' in the chat.'
        : 'Your payment is held in escrow. Confirm when ' + adventurer + ' finishes to release it.'
    case 'completed':
      return item.isAdventurer ? peso(item.reward) + ' was released to you.' : 'Done! The reward was released.'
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

  const { isAdventurer, status } = item
  const otherName = isAdventurer ? item.posterName : item.adventurerName
  const otherId = isAdventurer ? item.posterId : item.adventurerId
  const canCancel = ['requested', 'accepted', 'in_progress'].includes(status) && !(status === 'requested' && !isAdventurer)

  async function run(action, extra) {
    setBusy(true)
    setError('')
    try {
      await onAction(item, action, extra)
    } catch (err) {
      setError(err.message)
    }
    setBusy(false)
  }

  async function handlePay(method) {
    await onAction(item, 'pay', method)
    setPaying(false)
  }

  async function handleReview(rating, comment) {
    await onReview(item, rating, comment)
    setReviewing(false)
  }

  let cancelLabel = isAdventurer ? 'Back out' : 'Cancel quest'
  if (status === 'requested') cancelLabel = 'Withdraw request'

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
            {item.payment && ' · paid with ' + item.payment.method.toUpperCase()}
          </p>
        </div>
        <span className="rounded-full bg-[#1f3a30] px-3 py-1 font-bold text-[#f4efe6]">{peso(item.reward)}</span>
      </div>

      <div className="mt-3">
        <AcceptanceSteps status={status} refunded={item.payment && item.payment.status === 'refunded'} />
      </div>
      {nextStep(item) && <p className="mt-2 text-sm text-[#1f3a30]">{nextStep(item)}</p>}

      <div className="mt-4 flex flex-wrap gap-2">
        {!isAdventurer && status === 'requested' && (
          <>
            <button type="button" disabled={busy} onClick={() => run('accept')} className={BUTTON}>
              Accept {item.adventurerName.split(' ')[0]}
            </button>
            <button type="button" disabled={busy} onClick={() => run('decline')} className={OUTLINE}>
              Decline
            </button>
          </>
        )}
        {!isAdventurer && status === 'accepted' && !paying && (
          <button type="button" onClick={() => setPaying(true)} className={BUTTON}>
            Pay {peso(item.reward)} into escrow
          </button>
        )}
        {!isAdventurer && status === 'in_progress' && (
          <button type="button" disabled={busy} onClick={() => run('confirm')} className={BUTTON}>
            Confirm done and release {peso(item.reward)}
          </button>
        )}
        {status === 'completed' && !item.reviewed && !reviewing && (
          <button type="button" onClick={() => setReviewing(true)} className={BUTTON}>
            ★ Rate {otherName.split(' ')[0]}
          </button>
        )}
        {status === 'completed' && item.reviewed && (
          <span className="px-2 py-1.5 text-sm text-[#7f8b6a]">✓ You rated {otherName.split(' ')[0]}</span>
        )}
        {HAS_CHAT.includes(status) && (
          <a href={'#/messages?quest=' + item.questId} className={OUTLINE}>
            {status === 'completed' || status === 'cancelled' ? 'Read chat' : 'Open chat'}
          </a>
        )}
        {canCancel && !confirmingCancel && (
          <button type="button" onClick={() => setConfirmingCancel(true)} className="rounded-full px-3 py-1.5 text-sm text-[#b83f45] hover:bg-[#b83f45]/10">
            {cancelLabel}
          </button>
        )}
      </div>

      {confirmingCancel && canCancel && (
        <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl bg-[#b83f45]/10 p-3 text-sm">
          <span>
            {status === 'requested' ? 'Take back your request?' : 'Stop this quest for both of you?'}
            {status === 'in_progress' && ' The payment in escrow is refunded.'}
          </span>
          <button type="button" disabled={busy} onClick={() => run('cancel')} className="rounded-full bg-[#b83f45] px-4 py-1.5 font-semibold text-white">
            Yes, {cancelLabel.toLowerCase()}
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
