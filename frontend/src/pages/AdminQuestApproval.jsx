// Admin Quest Approval page: fetches GET /api/admin/quests and sends approve or reject with adminId.
import { useEffect, useState } from 'react'
import { CURRENT_USER_ID } from '../currentUser.js'
import { getJson, postJson } from '../utils/api.js'
import AdminTabs from '../components/admin/AdminTabs.jsx'
import PendingQuestList from '../components/admin/quests/PendingQuestList.jsx'

const TABS = [
  { value: 'PENDING', label: 'Waiting for approval' },
  { value: 'REJECTED', label: 'Rejected' },
]

function AdminQuestApproval() {
  const [status, setStatus] = useState('PENDING')
  const [quests, setQuests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let ignore = false

    async function loadQuests() {
      try {
        const data = await getJson('/admin/quests?status=' + status)
        if (!ignore) {
          setQuests(data)
          setError('')
        }
      } catch (err) {
        if (!ignore) setError(err.message)
      }
      if (!ignore) setLoading(false)
    }

    loadQuests()
    return () => {
      ignore = true
    }
  }, [status])

  function handleTab(next) {
    if (next === status) return
    setLoading(true)
    setNotice('')
    setStatus(next)
  }

  async function handleApprove(questId) {
    const quest = await postJson('/admin/quests/' + questId + '/approve', { adminId: CURRENT_USER_ID })
    setQuests(quests.filter((q) => q.id !== questId))
    setNotice('“' + quest.title + '” is now on the Quest Board. ' + quest.posterName + ' was notified.')
  }

  async function handleReject(questId, reason) {
    const quest = await postJson('/admin/quests/' + questId + '/reject', { adminId: CURRENT_USER_ID, reason })
    setQuests(quests.filter((q) => q.id !== questId))
    setNotice('“' + quest.title + '” was rejected. ' + quest.posterName + ' got the reason and their energy back.')
  }

  return (
    <main className="mx-auto max-w-[1040px] p-4 md:p-10">
      <h1 className="font-display text-4xl font-black text-[#1f3a30]">PENDING QUESTS</h1>
      <p className="mt-1 mb-6 text-[#6d7660]">
        New quests wait here until an admin checks them. Approved quests go straight to the Quest Board.
      </p>

      <div className="mb-5">
        <AdminTabs options={TABS} value={status} onChange={handleTab} />
      </div>

      {notice && <p className="mb-4 rounded-xl bg-[#1f3a30] px-4 py-3 text-sm text-[#f4efe6]">{notice}</p>}
      {loading && <p className="text-[#7f8b6a]">Loading quests...</p>}
      {!loading && error && <p className="text-[#b83f45]">{error}</p>}
      {!loading && !error && (
        <PendingQuestList
          quests={quests}
          emptyText={status === 'PENDING' ? 'No quests are waiting. All caught up!' : 'No rejected quests.'}
          onApprove={handleApprove}
          onReject={handleReject}
        />
      )}
    </main>
  )
}

export default AdminQuestApproval
