// ProfileHeader: name, role, course and year.
import VerifiedBadge from './VerifiedBadge.jsx'

// "Juan Dela Cruz" -> "JD" for the round avatar.
function initials(name) {
  return name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
}

function ProfileHeader({ profile, isMe }) {
  const isAdmin = profile.role === 'ADMIN'
  let course = isAdmin ? 'Guild admin' : 'Student'
  if (profile.program) course = profile.program + (profile.yearLevel ? ' · Year ' + profile.yearLevel : '')

  return (
    <div className="flex flex-wrap items-center gap-5">
      <div className="grid h-24 w-24 shrink-0 place-items-center rounded-full bg-[#7f8b6a] font-display text-3xl font-black text-[#fbf8f2]">
        {initials(profile.fullName)}
      </div>
      <div className="flex-1">
        <h1 className="font-display text-4xl font-black text-[#1f3a30]">
          {profile.fullName}
          {isMe && <span className="ml-3 align-middle text-sm font-semibold text-[#7f8b6a]">(you)</span>}
        </h1>
        <p className="mt-1 text-[#6d7660]">{course}</p>
        {profile.verified && (
          <div className="mt-2">
            <VerifiedBadge />
          </div>
        )}
      </div>
    </div>
  )
}

export default ProfileHeader
