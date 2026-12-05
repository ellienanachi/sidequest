// ProfileDetails: preferred location and other details.
function ProfileDetails({ profile }) {
  return (
    <dl className="grid gap-3 text-sm">
      <div>
        <dt className="text-xs font-bold tracking-wide text-[#7f8b6a] uppercase">Usually around</dt>
        <dd className="mt-0.5 font-semibold">{profile.preferredLocation || 'Not set yet'}</dd>
      </div>
      <div>
        <dt className="text-xs font-bold tracking-wide text-[#7f8b6a] uppercase">Program</dt>
        <dd className="mt-0.5 font-semibold">{profile.program || '—'}</dd>
      </div>
      <div>
        <dt className="text-xs font-bold tracking-wide text-[#7f8b6a] uppercase">Year level</dt>
        <dd className="mt-0.5 font-semibold">{profile.yearLevel || '—'}</dd>
      </div>
    </dl>
  )
}

export default ProfileDetails
