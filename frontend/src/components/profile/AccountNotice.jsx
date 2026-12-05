// AccountNotice: a notice when accountStatus is SUSPENDED or BANNED.
const NOTICES = {
  PENDING: 'This student ID is still waiting for an admin to check it.',
  SUSPENDED: 'This account is suspended for now. It can’t post, accept or message until an admin reinstates it.',
  BANNED: 'This account is banned from SideQuest/s.',
}

function AccountNotice({ accountStatus }) {
  const notice = NOTICES[accountStatus]
  if (!notice) return null

  return (
    <p className="rounded-xl border border-[#b83f45]/40 bg-[#b83f45]/10 px-4 py-3 text-sm font-semibold text-[#b83f45]">
      {notice}
    </p>
  )
}

export default AccountNotice
