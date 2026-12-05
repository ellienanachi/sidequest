// Admin Student IDs page: GET /api/verifications by status, approve or reject with adminId.
import { useEffect, useState } from 'react'
import { CURRENT_USER_ID } from '../currentUser.js'
import { getJson, postJson } from '../utils/api.js'
import AdminTabs from '../components/admin/AdminTabs.jsx'
import VerificationCard from '../components/admin/verifications/VerificationCard.jsx'

const TABS = [
  { value: 'PENDING', label: 'Waiting' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
]

function AdminVerifications() {
  const [status, setStatus] = useState('PENDING')
  const [verifications, setVerifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let ignore = false

    async function loadVerifications() {
      try {
        const data = await getJson('/verifications?status=' + status)
        if (!ignore) {
          setVerifications(data)
          setError('')
        }
      } catch (err) {
        if (!ignore) setError(err.message)
      }
      if (!ignore) setLoading(false)
    }

    loadVerifications()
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

  async function handleDecide(verificationId, action) {
    const result = await postJson('/verifications/' + verificationId + '/' + action, { adminId: CURRENT_USER_ID })
    setVerifications(verifications.filter((v) => v.id !== verificationId))
    setNotice(
      action === 'approve'
        ? result.fullName + ' is verified. Their account is active now.'
        : result.fullName + '’s photo was rejected. They can send a new one.'
    )
  }

  return (
    <main className="mx-auto max-w-[1040px] p-4 md:p-10">
      <h1 className="font-display text-4xl font-black text-[#1f3a30]">STUDENT IDS</h1>
      <p className="mt-1 mb-6 text-[#6d7660]">
        Compare each photo with the student number. Approving makes the account active.
      </p>

      <div className="mb-5">
        <AdminTabs options={TABS} value={status} onChange={handleTab} />
      </div>

      {notice && <p className="mb-4 rounded-xl bg-[#1f3a30] px-4 py-3 text-sm text-[#f4efe6]">{notice}</p>}
      {loading && <p className="text-[#7f8b6a]">Loading...</p>}
      {!loading && error && <p className="text-[#b83f45]">{error}</p>}
      {!loading && !error && verifications.length === 0 && (
        <p className="rounded-2xl border-2 border-dashed border-[#c8b48a] p-10 text-center text-[#7f8b6a]">Nothing here.</p>
      )}
      {!loading && !error && verifications.length > 0 && (
        <ul className="flex flex-col gap-3">
          {verifications.map((verification) => (
            <VerificationCard key={verification.id} verification={verification} onDecide={handleDecide} />
          ))}
        </ul>
      )}
    </main>
  )
}

export default AdminVerifications
