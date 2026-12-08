// QuestActions: what you can do with a quest on its details page.
//   Your own quest: edit or cancel it while it's pending or open, or repost it once it's over.
//   Someone else's open quest: Request! it, and save it for later.
import { useState } from 'react'
import { energyForSize } from '../../utils/lookups.js'

const BIG_BUTTON =
  'w-full rounded-2xl bg-[#c8b48a] px-4 py-3 text-center font-display font-black tracking-wide text-[#fbf8f2] uppercase hover:bg-[#b29c6e] disabled:opacity-50'
const SMALL_BUTTON =
  'rounded-full border border-[#1f3a30] px-4 py-1.5 text-sm font-semibold text-[#1f3a30] hover:bg-[#efe6d6] disabled:opacity-50'

// Your request's status, in words.
const REQUEST_TEXT = {
  requested: 'You asked for this quest. Waiting for the quest giver to accept.',
  accepted: 'The quest giver accepted you! They pay the reward into escrow next.',
  in_progress: 'The reward is in escrow. Do the quest!',
  completed: 'You finished this quest.',
  rejected: 'The quest giver picked someone else this time.',
  cancelled: 'This request was cancelled.',
}

function OwnQuestActions({ quest, waitingRequests, onCancel, onRepost }) {
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const canChange = quest.status === 'PENDING' || quest.status === 'OPEN'
  const canRepost = quest.status === 'COMPLETED' || quest.status === 'EXPIRED'

  async function run(action) {
    setBusy(true)
    setError('')
    try {
      await action()
    } catch (err) {
      setError(err.message)
    }
    setBusy(false)
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl bg-[#efe6d6] p-4 text-sm">
      <p className="font-semibold text-[#1f3a30]">This is your quest.</p>
      {quest.status === 'PENDING' && <p>An admin is checking it. It goes on the Quest Board once it’s approved.</p>}
      {waitingRequests > 0 && (
        <p>
          {waitingRequests} {waitingRequests === 1 ? 'person wants' : 'people want'} to do it. Accept one in{' '}
          <a href="#/my-quests" className="font-semibold underline">My Quests</a>.
        </p>
      )}
      {quest.status === 'REJECTED' && <p>An admin rejected it. See why in your Alerts.</p>}

      {canChange && !confirming && (
        <div className="flex flex-wrap gap-2">
          <a href={'#/post?edit=' + quest.id} className={SMALL_BUTTON}>Edit</a>
          <button type="button" onClick={() => setConfirming(true)} className={SMALL_BUTTON}>Cancel quest</button>
        </div>
      )}
      {confirming && (
        <div className="flex flex-wrap items-center gap-2">
          <span>Cancel it? The posting energy isn’t refunded.</span>
          <button type="button" disabled={busy} onClick={() => run(onCancel)} className="rounded-full bg-[#b83f45] px-4 py-1.5 font-semibold text-white">
            Yes, cancel
          </button>
          <button type="button" onClick={() => setConfirming(false)} className="rounded-full px-3 py-1.5 hover:bg-[#fbf8f2]">
            Keep it
          </button>
        </div>
      )}
      {canRepost && (
        <>
          <button type="button" disabled={busy} onClick={() => run(onRepost)} className={BIG_BUTTON}>
            Repost this quest
          </button>
          <p className="text-xs text-[#6d7660]">
            Posts a copy due in 7 days. It costs {energyForSize(quest.size)} ⚡ and an admin checks it again.
          </p>
        </>
      )}
      {error && <p className="text-[#b83f45]">{error}</p>}
    </div>
  )
}

function RequestBox({ me, isTaken, myRequest, onRequest }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const isActive = me && me.status === 'ACTIVE'

  async function handleRequest() {
    setBusy(true)
    setError('')
    try {
      await onRequest()
    } catch (err) {
      setError(err.message)
    }
    setBusy(false)
  }

  if (myRequest) {
    return (
      <div className="rounded-2xl bg-[#fbf8f2] p-4 text-sm text-[#1f3a30]">
        {REQUEST_TEXT[myRequest.status]}{' '}
        <a href="#/my-quests" className="font-semibold underline">My Quests</a>
      </div>
    )
  }
  if (isTaken) {
    return <div className="rounded-2xl bg-[#fbf8f2] p-4 text-sm text-[#6d7660]">Someone is already doing this quest.</div>
  }

  return (
    <div className="rounded-2xl bg-[#fbf8f2] p-4 text-sm text-[#6d7660]">
      <button type="button" onClick={handleRequest} disabled={busy || !isActive} className={BIG_BUTTON + ' mb-2'}>
        {busy ? 'Requesting...' : 'Request!'}
      </button>
      {isActive && <>Asks the quest giver to let you do it. They pick who gets it.</>}
      {me && (me.status === 'SUSPENDED' || me.status === 'BANNED') && <>Your account is {me.status.toLowerCase()}.</>}
      {error && <p className="mt-2 text-[#b83f45]">{error}</p>}
    </div>
  )
}

function QuestActions({ quest, me, isMine, isSaved, isTaken, myRequest, waitingRequests, onRequest, onCancel, onRepost, onToggleSave }) {
  const [error, setError] = useState('')

  async function handleToggleSave() {
    setError('')
    try {
      await onToggleSave()
    } catch (err) {
      setError(err.message)
    }
  }

  if (isMine) {
    return <OwnQuestActions quest={quest} waitingRequests={waitingRequests} onCancel={onCancel} onRepost={onRepost} />
  }
  return (
    <>
      {(quest.status === 'OPEN' || myRequest) && (
        <RequestBox me={me} isTaken={isTaken} myRequest={myRequest} onRequest={onRequest} />
      )}
      <button type="button" onClick={handleToggleSave} className={SMALL_BUTTON + ' self-start'}>
        {isSaved ? '★ Saved' : '☆ Save for later'}
      </button>
      {error && <p className="text-sm text-[#b83f45]">{error}</p>}
    </>
  )
}

export default QuestActions
