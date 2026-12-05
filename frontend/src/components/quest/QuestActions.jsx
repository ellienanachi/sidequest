// QuestActions: what you can do with a quest on its details page.
//   Your own quest: edit or cancel it before someone accepts it, or repost it once it's over.
//   Someone else's open quest: Request! (1 energy), and save it for later.
import { useState } from 'react'

const BIG_BUTTON =
  'w-full rounded-2xl bg-[#c8b48a] px-4 py-3 text-center font-display font-black tracking-wide text-[#fbf8f2] uppercase hover:bg-[#b29c6e] disabled:opacity-50'
const SMALL_BUTTON =
  'rounded-full border border-[#1f3a30] px-4 py-1.5 text-sm font-semibold text-[#1f3a30] hover:bg-[#efe6d6] disabled:opacity-50'

function OwnQuestActions({ quest, onCancel }) {
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState('')
  const canChange = quest.status === 'PENDING' || quest.status === 'OPEN'
  const canRepost = ['COMPLETED', 'EXPIRED', 'CANCELLED'].includes(quest.status)

  async function handleCancel() {
    setError('')
    try {
      await onCancel()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl bg-[#efe6d6] p-4 text-sm">
      <p className="font-semibold text-[#1f3a30]">This is your quest.</p>
      {quest.status === 'PENDING' && <p>An admin is checking it. It goes on the Quest Board once it’s approved.</p>}
      {quest.status === 'IN_PROGRESS' && (
        <p>
          Someone accepted it! Pay and track it in <a href="#/my-quests" className="font-semibold underline">My Quests</a>.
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
          <button type="button" onClick={handleCancel} className="rounded-full bg-[#b83f45] px-4 py-1.5 font-semibold text-white">
            Yes, cancel
          </button>
          <button type="button" onClick={() => setConfirming(false)} className="rounded-full px-3 py-1.5 hover:bg-[#fbf8f2]">
            Keep it
          </button>
        </div>
      )}
      {canRepost && <a href={'#/post?repost=' + quest.id} className={BIG_BUTTON}>Repost this quest</a>}
      {error && <p className="text-[#b83f45]">{error}</p>}
    </div>
  )
}

function RequestBox({ quest, me, onRequest }) {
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
      setBusy(false)
    }
  }

  return (
    <div className="rounded-2xl bg-[#fbf8f2] p-4 text-sm text-[#6d7660]">
      <button type="button" onClick={handleRequest} disabled={busy || !isActive} className={BIG_BUTTON + ' mb-2'}>
        {busy ? 'Requesting...' : 'Request!'}
      </button>
      {isActive && <>Takes the quest for you. Costs {quest.energyToAccept} ⚡ energy (you have {me.energy}).</>}
      {me && me.status === 'PENDING' && (
        <>
          You can accept quests once an admin checks your student ID.{' '}
          <a href="#/verify" className="font-semibold underline">Verify my ID</a>
        </>
      )}
      {me && (me.status === 'SUSPENDED' || me.status === 'BANNED') && <>Your account is {me.status.toLowerCase()}.</>}
      {error && <p className="mt-2 text-[#b83f45]">{error}</p>}
    </div>
  )
}

function QuestActions({ quest, me, isMine, isSaved, onRequest, onCancel, onToggleSave }) {
  if (isMine) {
    return <OwnQuestActions quest={quest} onCancel={onCancel} />
  }
  return (
    <>
      {quest.status === 'OPEN' && <RequestBox quest={quest} me={me} onRequest={onRequest} />}
      <button type="button" onClick={onToggleSave} className={SMALL_BUTTON + ' self-start'}>
        {isSaved ? '★ Saved' : '☆ Save for later'}
      </button>
    </>
  )
}

export default QuestActions
