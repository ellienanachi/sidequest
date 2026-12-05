// UserStatusFilter: all, ACTIVE, PENDING, SUSPENDED or BANNED.
import AdminTabs from '../AdminTabs.jsx'

const STATUSES = [
  { value: '', label: 'Everyone' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'PENDING', label: 'Pending ID' },
  { value: 'SUSPENDED', label: 'Suspended' },
  { value: 'BANNED', label: 'Banned' },
]

function UserStatusFilter({ status, onChange }) {
  return <AdminTabs options={STATUSES} value={status} onChange={onChange} />
}

export default UserStatusFilter
