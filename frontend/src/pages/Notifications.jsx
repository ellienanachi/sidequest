// Alerts page (Objective 3): GET /api/notifications, newest first.
// Opening it marks them all read (POST /api/notifications/read), which clears the badge.
import { useEffect, useState } from 'react'
import { CURRENT_USER_ID } from '../currentUser.js'
import { getJson, postJson } from '../utils/api.js'
import { dateTime } from '../utils/format.js'

const ICONS = {
  QUEST_ALERT: '📣',
  QUEST_APPROVED: '✅',
  QUEST_REJECTED: '⛔',
  QUEST_ACCEPTED: '🤝',
  QUEST_FUNDED: '🔒',
  QUEST_DONE: '📦',
  QUEST_COMPLETED: '🏁',
  QUEST_CANCELLED: '✖️',
  PAYMENT: '💸',
}

function Notifications() {
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let ignore = false

    async function loadAlerts() {
      try {
        const data = await getJson('/notifications?userId=' + CURRENT_USER_ID)
        if (!ignore) setAlerts(data)
        if (data.some((alert) => !alert.read)) {
          await postJson('/notifications/read', { userId: CURRENT_USER_ID })
        }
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
          No alerts yet. Follow a category on the <a href="#/saved" className="underline">Saved</a> page to hear about new quests.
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
                {alert.questId && (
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
