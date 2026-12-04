// Admin Users page: fetches GET /api/admin/users and sends suspend, ban or reinstate with adminId.
import { useEffect, useState } from 'react'
import { CURRENT_USER_ID } from '../currentUser.js'
import { getJson, postJson } from '../utils/api.js'
import UserStatusFilter from '../components/admin/users/UserStatusFilter.jsx'
import UserList from '../components/admin/users/UserList.jsx'

const DONE_WORDS = { suspend: 'suspended', ban: 'banned', reinstate: 'reinstated' }

function AdminUsers() {
  const [status, setStatus] = useState('')
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let ignore = false

    async function loadUsers() {
      try {
        const data = await getJson('/admin/users' + (status ? '?status=' + status : ''))
        if (!ignore) {
          setUsers(data)
          setError('')
        }
      } catch (err) {
        if (!ignore) setError(err.message)
      }
      if (!ignore) setLoading(false)
    }

    loadUsers()
    return () => {
      ignore = true
    }
  }, [status])

  function handleFilter(next) {
    if (next === status) return
    setLoading(true)
    setNotice('')
    setStatus(next)
  }

  // reason is only sent for suspend and ban. The row stays, with its new status.
  async function handleAction(userId, action, reason) {
    const body = { adminId: CURRENT_USER_ID }
    if (reason) body.reason = reason
    const updated = await postJson('/admin/users/' + userId + '/' + action, body)
    setUsers(users.map((user) => (user.id === userId ? updated : user)))
    setNotice(updated.fullName + ' was ' + DONE_WORDS[action] + '.')
  }

  return (
    <main className="mx-auto max-w-[1040px] p-4 md:p-10">
      <h1 className="font-display text-4xl font-black text-[#1f3a30]">USERS</h1>
      <p className="mt-1 mb-6 text-[#6d7660]">
        Suspend someone for a while, ban them for good, or reinstate them. Always say why.
      </p>

      <div className="mb-5">
        <UserStatusFilter status={status} onChange={handleFilter} />
      </div>

      {notice && <p className="mb-4 rounded-xl bg-[#1f3a30] px-4 py-3 text-sm text-[#f4efe6]">{notice}</p>}
      {loading && <p className="text-[#7f8b6a]">Loading users...</p>}
      {!loading && error && <p className="text-[#b83f45]">{error}</p>}
      {!loading && !error && <UserList users={users} onAction={handleAction} />}
    </main>
  )
}

export default AdminUsers
