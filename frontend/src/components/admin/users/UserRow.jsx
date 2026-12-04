// UserRow: one user (name, student ID, email, role, status) and their actions.
import { useState } from 'react'
import { statusLabel } from '../../../utils/format.js'
import ModerateForm from './ModerateForm.jsx'
import ReinstateButton from './ReinstateButton.jsx'

const STATUS_COLORS = {
  ACTIVE: 'bg-[#7f8b6a] text-[#fbf8f2]',
  PENDING: 'bg-[#c8b48a] text-[#1f3a30]',
  SUSPENDED: 'bg-[#b83f45]/15 text-[#b83f45]',
  BANNED: 'bg-[#b83f45] text-white',
}

function UserRow({ user, onAction }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function run(action, reason) {
    setBusy(true)
    setError('')
    try {
      await onAction(user.id, action, reason)
    } catch (err) {
      setError(err.message)
    }
    setBusy(false)
  }

  const isAdmin = user.role === 'ADMIN'
  const isStopped = user.status === 'SUSPENDED' || user.status === 'BANNED'

  return (
    <li className="flex flex-wrap items-center gap-4 rounded-2xl bg-[#fbf8f2] p-4">
      <div className="min-w-[220px] flex-1">
        <a href={'#/profile/' + user.id} className="font-semibold text-[#1f3a30] hover:underline">
          {user.fullName}
        </a>
        {isAdmin && <span className="ml-2 text-xs font-bold text-[#7f8b6a]">ADMIN</span>}
        <p className="text-xs text-[#6d7660]">
          {user.studentId} · {user.email}
        </p>
      </div>

      <span className={'rounded-full px-3 py-1 text-xs font-bold ' + STATUS_COLORS[user.status]}>
        {statusLabel(user.status)}
      </span>

      <div className="flex min-w-[200px] flex-wrap justify-end gap-2">
        {!isAdmin && isStopped && <ReinstateButton busy={busy} onReinstate={() => run('reinstate')} />}
        {!isAdmin && user.status !== 'BANNED' && user.status !== 'PENDING' && (
          // key: a new status starts a fresh, closed form.
          <ModerateForm
            key={user.status}
            canSuspend={user.status === 'ACTIVE'}
            busy={busy}
            onModerate={run}
          />
        )}
        {user.status === 'PENDING' && (
          <a href="#/admin/verifications" className="text-sm font-semibold text-[#1f3a30] underline">
            Check their student ID
          </a>
        )}
      </div>

      {error && <p className="w-full text-sm text-[#b83f45]">{error}</p>}
    </li>
  )
}

export default UserRow
