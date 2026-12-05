// ReportStatusTabs: OPEN, UNDER_REVIEW, RESOLVED and DISMISSED tabs.
import AdminTabs from '../AdminTabs.jsx'

const STATUSES = [
  { value: 'OPEN', label: 'Open' },
  { value: 'UNDER_REVIEW', label: 'Under review' },
  { value: 'RESOLVED', label: 'Resolved' },
  { value: 'DISMISSED', label: 'Dismissed' },
]

function ReportStatusTabs({ status, onChange }) {
  return <AdminTabs options={STATUSES} value={status} onChange={onChange} />
}

export default ReportStatusTabs
