// UserList: one UserRow per user, A to Z.
import UserRow from './UserRow.jsx'

function UserList({ users, onAction }) {
  if (users.length === 0) {
    return <p className="rounded-2xl border-2 border-dashed border-[#c8b48a] p-10 text-center text-[#7f8b6a]">No users here.</p>
  }

  return (
    <ul className="flex flex-col gap-2">
      {users.map((user) => (
        <UserRow key={user.id} user={user} onAction={onAction} />
      ))}
    </ul>
  )
}

export default UserList
