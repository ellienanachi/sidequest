// Admin Student IDs page: GET /api/verifications (every check, needs the admin's login session),
// then approve or reject. Approving makes the account ACTIVE so it can log in.
// The names come from GET /api/admin/users.
import { useEffect, useState } from 'react'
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
  const [users, setUsers] = useState({}) // user id -> { fullName, email }
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let ignore = false

    async function loadVerifications() {
      try {
        const [data, userList] = await Promise.all([getJson('/verifications'), getJson('/admin/users')])
        if (ignore) return
        const byId = {}
        userList.forEach((user) => {
          byId[user.id] = user
        })
        setUsers(byId)
        setVerifications(data)
      } catch (err) {
        if (!ignore) setError(err.message)
      }
      if (!ignore) setLoading(false)
    }

    loadVerifications()
    return () => {
      ignore = true
    }
  }, [])

  function handleTab(next) {
    setNotice('')
    setStatus(next)
  }

  async function handleDecide(verification, action) {
    const result = await postJson('/verifications/' + verification.id + '/' + action)
    setVerifications(verifications.map((v) => (v.id === verification.id ? { ...v, status: result.status } : v)))
    const name = users[verification.userId] ? users[verification.userId].fullName : 'The student'
    setNotice(
      action === 'approve'
        ? name + ' is verified. Their account is active now, so they can log in.'
        : name + '’s ID photo was rejected.'
    )
  }

  const shown = verifications.filter((v) => v.status === status)

  return (
    <main className="mx-auto max-w-[1040px] p-4 md:p-10">
      <h1 className="font-display text-4xl font-black text-[#1f3a30]">STUDENT IDS</h1>
      <p className="mt-1 mb-6 text-[#6d7660]">
        Check each photo against the name and CIT-U email. Approving lets the student log in.
      </p>

      <div className="mb-5">
        <AdminTabs options={TABS} value={status} onChange={handleTab} />
      </div>

      {notice && <p className="mb-4 rounded-xl bg-[#1f3a30] px-4 py-3 text-sm text-[#f4efe6]">{notice}</p>}
      {loading && <p className="text-[#7f8b6a]">Loading...</p>}
      {!loading && error && <p className="text-[#b83f45]">{error}</p>}
      {!loading && !error && shown.length === 0 && (
        <p className="rounded-2xl border-2 border-dashed border-[#c8b48a] p-10 text-center text-[#7f8b6a]">Nothing here.</p>
      )}
      {!loading && !error && shown.length > 0 && (
        <ul className="flex flex-col gap-3">
          {shown.map((verification) => (
            <VerificationCard
              key={verification.id}
              verification={verification}
              user={users[verification.userId]}
              onDecide={handleDecide}
            />
          ))}
        </ul>
      )}
    </main>
  )
}

export default AdminVerifications
