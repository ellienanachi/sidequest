// Admin Reports page: fetches GET /api/reports and sends review, resolve and dismiss with adminId.
import { useEffect, useState } from 'react'
import { CURRENT_USER_ID } from '../currentUser.js'
import { getJson, postJson } from '../utils/api.js'
import ReportStatusTabs from '../components/admin/reports/ReportStatusTabs.jsx'
import ReportTypeFilter from '../components/admin/reports/ReportTypeFilter.jsx'
import ReportList from '../components/admin/reports/ReportList.jsx'

const DONE_MESSAGES = {
  review: 'is now under review',
  resolve: 'was resolved',
  dismiss: 'was dismissed',
}

function AdminReports() {
  const [status, setStatus] = useState('OPEN')
  const [targetType, setTargetType] = useState('')
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  // Names for the report targets: user id -> name, acceptance id -> its quest.
  const [userNames, setUserNames] = useState({})
  const [acceptances, setAcceptances] = useState({})

  useEffect(() => {
    let ignore = false

    async function loadNames() {
      try {
        // There's no "every acceptance" endpoint, so collect them quest by quest.
        const [users, quests] = await Promise.all([getJson('/admin/users'), getJson('/quests')])
        const perQuest = await Promise.all(quests.map((quest) => getJson('/quest-acceptances/quest/' + quest.id)))
        if (ignore) return
        const names = {}
        users.forEach((user) => {
          names[user.id] = user.fullName
        })
        const byId = {}
        perQuest.flat().forEach((acceptance) => {
          const quest = quests.find((q) => q.id === acceptance.questId)
          byId[acceptance.id] = {
            questId: acceptance.questId,
            questTitle: quest ? quest.title : 'Quest #' + acceptance.questId,
            adventurerName: names[acceptance.adventurerId] || 'User #' + acceptance.adventurerId,
          }
        })
        setUserNames(names)
        setAcceptances(byId)
      } catch {
        // Without the names the cards fall back to "User #3".
      }
    }

    loadNames()
    return () => {
      ignore = true
    }
  }, [])

  useEffect(() => {
    let ignore = false

    async function loadReports() {
      try {
        let path = '/reports?status=' + status
        if (targetType) path += '&targetType=' + targetType
        const data = await getJson(path)
        if (!ignore) {
          setReports(data)
          setError('')
        }
      } catch (err) {
        if (!ignore) setError(err.message)
      }
      if (!ignore) setLoading(false)
    }

    loadReports()
    return () => {
      ignore = true
    }
  }, [status, targetType])

  function handleStatus(next) {
    if (next === status) return
    setLoading(true)
    setNotice('')
    setStatus(next)
  }

  function handleType(next) {
    setLoading(true)
    setNotice('')
    setTargetType(next)
  }

  // The report moves to another tab, so it leaves this list.
  async function handleAction(reportId, action) {
    await postJson('/reports/' + reportId + '/' + action, { adminId: CURRENT_USER_ID })
    setReports(reports.filter((report) => report.id !== reportId))
    setNotice('Report #' + reportId + ' ' + DONE_MESSAGES[action] + '.')
  }

  return (
    <main className="mx-auto max-w-[1040px] p-4 md:p-10">
      <h1 className="font-display text-4xl font-black text-[#1f3a30]">REPORTS</h1>
      <p className="mt-1 mb-6 text-[#6d7660]">
        Reports and disputes from students. Start a review, then resolve it or dismiss it.
      </p>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <ReportStatusTabs status={status} onChange={handleStatus} />
        <ReportTypeFilter targetType={targetType} onChange={handleType} />
      </div>

      {notice && <p className="mb-4 rounded-xl bg-[#1f3a30] px-4 py-3 text-sm text-[#f4efe6]">{notice}</p>}
      {loading && <p className="text-[#7f8b6a]">Loading reports...</p>}
      {!loading && error && <p className="text-[#b83f45]">{error}</p>}
      {!loading && !error && (
        <ReportList reports={reports} userNames={userNames} acceptances={acceptances} onAction={handleAction} />
      )}
    </main>
  )
}

export default AdminReports
