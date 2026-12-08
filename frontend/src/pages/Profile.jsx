// Profile page: fetches GET /api/profiles/{userId}/public (name, rank, reviews) and passes it down.
// Your own program and year level change with PUT /api/profiles/{userId} (needs the login session).
// App gives it key={userId}, so opening another profile starts this page fresh.
import { useEffect, useState } from 'react'
import { CURRENT_USER_ID } from '../currentUser.js'
import { putJson } from '../utils/api.js'
import { getPublicProfile } from '../utils/lookups.js'
import ProfileHeader from '../components/profile/ProfileHeader.jsx'
import AccountNotice from '../components/profile/AccountNotice.jsx'
import ProfileDetails from '../components/profile/ProfileDetails.jsx'
import RankProgress from '../components/profile/RankProgress.jsx'
import RankLadder from '../components/profile/RankLadder.jsx'
import RatingSummary from '../components/profile/RatingSummary.jsx'
import ReviewList from '../components/profile/ReviewList.jsx'
import EditProfileForm from '../components/profile/EditProfileForm.jsx'

function Profile({ userId }) {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(false)

  useEffect(() => {
    let ignore = false

    async function loadProfile() {
      try {
        const data = await getPublicProfile(userId, true)
        if (!ignore) setProfile(data)
      } catch (err) {
        if (!ignore) setError(err.message)
      }
      if (!ignore) setLoading(false)
    }

    loadProfile()
    return () => {
      ignore = true
    }
  }, [userId])

  if (loading) {
    return <p className="p-10 text-center text-[#7f8b6a]">Loading profile...</p>
  }
  if (error) {
    return <p className="p-10 text-center text-[#b83f45]">{error}</p>
  }

  const isAdmin = profile.role === 'ADMIN'
  const isMe = profile.userId === CURRENT_USER_ID

  async function handleSave(changes) {
    const saved = await putJson('/profiles/' + userId, changes)
    setProfile({ ...profile, program: saved.program, yearLevel: saved.yearLevel })
    setEditing(false)
  }

  return (
    <main className="mx-auto flex max-w-[1040px] flex-col gap-6 p-4 md:p-10">
      <ProfileHeader profile={profile} isMe={isMe} />
      <AccountNotice accountStatus={profile.accountStatus} />

      {isMe && !isAdmin && !editing && (
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="self-start rounded-full border border-[#1f3a30] px-4 py-1.5 text-sm font-semibold text-[#1f3a30] hover:bg-[#efe6d6]"
        >
          Edit profile
        </button>
      )}
      {editing && <EditProfileForm profile={profile} onSave={handleSave} onCancel={() => setEditing(false)} />}

      {!isAdmin && (
        <section className="grid gap-6 md:grid-cols-[1fr_280px]">
          <div className="rounded-2xl bg-[#1f3a30] p-6 text-[#f4efe6]">
            <RankProgress rank={profile.rank} />
          </div>
          <div className="rounded-2xl bg-[#fbf8f2] p-6">
            <ProfileDetails profile={profile} />
          </div>
        </section>
      )}

      {!isAdmin && (
        <section>
          <h2 className="mb-3 font-display text-xl font-black text-[#1f3a30]">THE GUILD LADDER</h2>
          <RankLadder currentLevel={profile.rank.level} />
        </section>
      )}

      {!isAdmin && (
        <section className="rounded-2xl bg-[#efe6d6] p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-black text-[#1f3a30]">REVIEWS</h2>
            <RatingSummary averageRating={profile.averageRating} reviewCount={profile.reviewCount} />
          </div>
          <ReviewList reviews={profile.reviews} />
        </section>
      )}

      {isAdmin && (
        <p className="rounded-2xl bg-[#fbf8f2] p-6 text-[#6d7660]">
          Admins keep the guild safe. They don’t take quests, so they have no rank or reviews.
        </p>
      )}
    </main>
  )
}

export default Profile
