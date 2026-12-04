// Verify Student ID page: shows your latest check and lets a PENDING account send one.
// The backend has no "my verification" endpoint yet, so it reads the three status lists
// from GET /api/verifications?status=... and keeps your newest one.
import { useEffect, useState } from 'react'
import { CURRENT_USER_ID } from '../currentUser.js'
import { getJson, postJson } from '../utils/api.js'
import VerificationStatusCard from '../components/account/VerificationStatusCard.jsx'
import VerificationForm from '../components/account/VerificationForm.jsx'

const STATUSES = ['PENDING', 'APPROVED', 'REJECTED']

function VerifyStudent({ me }) {
  const [latest, setLatest] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let ignore = false

    async function loadMine() {
      try {
        const lists = await Promise.all(STATUSES.map((status) => getJson('/verifications?status=' + status)))
        const mine = lists.flat().filter((v) => v.userId === CURRENT_USER_ID)
        mine.sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
        if (!ignore) setLatest(mine[0] || null)
      } catch (err) {
        if (!ignore) setError(err.message)
      }
      if (!ignore) setLoading(false)
    }

    loadMine()
    return () => {
      ignore = true
    }
  }, [])

  async function handleSubmit(idPhotoUrl) {
    const verification = await postJson('/verifications', { userId: CURRENT_USER_ID, idPhotoUrl })
    setLatest(verification)
  }

  // Only a PENDING account with nothing waiting can send a photo.
  const canSend = me && me.status === 'PENDING' && (!latest || latest.status === 'REJECTED')

  return (
    <main className="mx-auto flex max-w-[680px] flex-col gap-5 p-4 md:p-10">
      <div>
        <h1 className="font-display text-4xl font-black text-[#1f3a30]">VERIFY YOUR STUDENT ID</h1>
        <p className="mt-1 text-[#6d7660]">
          SideQuest/s is only for CIT-U students. Once an admin checks your ID, you can post and accept quests.
        </p>
      </div>

      {(loading || !me) && <p className="text-[#7f8b6a]">Loading...</p>}
      {error && <p className="text-[#b83f45]">{error}</p>}

      {!loading && me && me.role === 'ADMIN' && (
        <p className="rounded-2xl bg-[#fbf8f2] p-6 text-[#6d7660]">Admins don’t need a student ID check.</p>
      )}

      {!loading && me && latest && <VerificationStatusCard verification={latest} />}

      {!loading && me && !latest && me.role !== 'ADMIN' && me.status !== 'PENDING' && (
        <p className="rounded-2xl bg-[#1f3a30] p-6 text-[#f4efe6]">Your account is already checked. Nothing to do here!</p>
      )}

      {!loading && canSend && <VerificationForm onSubmit={handleSubmit} />}
    </main>
  )
}

export default VerifyStudent
