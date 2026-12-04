// UserSwitcher: the "Viewing as" menu in the top bar.
// Stand-in for logging in: pick a sample user and the whole app reloads as them.
import { CURRENT_USER_ID, switchUser } from '../currentUser.js'

function UserSwitcher({ users }) {
  return (
    <label className="flex items-center gap-2 text-xs text-[#f4efe6]/80">
      Viewing as
      <select
        value={CURRENT_USER_ID}
        onChange={(e) => switchUser(e.target.value)}
        className="rounded-full border border-[#c8b48a] bg-[#1f3a30] px-3 py-1.5 text-sm font-semibold text-[#f4efe6] outline-none"
      >
        {users.map((user) => (
          <option key={user.id} value={user.id}>
            {user.fullName}
            {user.role === 'ADMIN' ? ' (admin)' : ''}
            {user.status !== 'ACTIVE' ? ' · ' + user.status.toLowerCase() : ''}
          </option>
        ))}
      </select>
    </label>
  )
}

export default UserSwitcher
