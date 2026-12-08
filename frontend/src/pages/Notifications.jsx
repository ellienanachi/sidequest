// Alerts page (Objective 3): GET /api/notifications/user/{you}, newest first.
// Opening it marks each new one read (PATCH /api/notifications/{id}/read), which clears the badge.
import { useEffect, useState } from 'react'
import { CURRENT_USER_ID } from '../currentUser.js'
import { getJson, patchJson } from '../utils/api.js'
import { dateTime } from '../utils/format.js'

const ICONS = {
  quest_approved: '✅',
  quest_rejected: '⛔',
  quest_requested: '🙋',
  quest_accepted: '🤝',
  quest_in_progress: '🔒',
  quest_completed: '🏁',
  quest_cancelled: '✖️',
}

function Notifications() {
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let ignore = false

    async function loadAlerts() {
      try {
        const data = await getJson('/notifications/user/' + CURRENT_USER_ID)
        if (!ignore) setAlerts(data)
        await Promise.all(data.filter((alert) => !alert.read).map((alert) => patchJson('/notifications/' + alert.id + '/read')))
      } catch (err) {
        if (!ignore) setError(err.message)
      }
      if (!ignore) setLoading(false)
    }

    loadAlerts()
    return () => {
      ignore = true
    }
  }, [])

  return (
    <main className="mx-auto max-w-[760px] p-4 md:p-10">
      <h1 className="mb-6 font-display text-4xl font-black text-[#1f3a30]">ALERTS</h1>
      {loading && <p className="text-[#7f8b6a]">Loading...</p>}
      {error && <p className="text-[#b83f45]">{error}</p>}
      {!loading && !error && alerts.length === 0 && (
        <p className="rounded-2xl border-2 border-dashed border-[#c8b48a] p-10 text-center text-[#7f8b6a]">
          No alerts yet. You hear here when someone asks for your quest, accepts you, or an admin checks your quest.
        </p>
      )}
      <ul className="flex flex-col gap-2">
        {alerts.map((alert) => (
          <li
            key={alert.id}
            className={'flex gap-3 rounded-2xl p-4 ' + (alert.read ? 'bg-[#fbf8f2]' : 'bg-[#efe6d6] ring-2 ring-[#c8b48a]')}
          >
            <span className="text-xl" aria-hidden="true">{ICONS[alert.type] || '•'}</span>
            <div className="min-w-0 flex-1">
              <p className="text-[#1f2a24]">{alert.message}</p>
              <p className="mt-1 text-xs text-[#7f8b6a]">
                {dateTime(alert.createdAt)}
                {!alert.read && ' · new'}
                {alert.questId > 0 && (
                  <>
                    {' · '}
                    <a href={'#/quests/' + alert.questId} className="font-semibold text-[#1f3a30] underline">
                      See quest
                    </a>
                  </>
                )}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </main>
  )
}

export default Notifications
