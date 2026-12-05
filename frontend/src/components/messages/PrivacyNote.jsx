// PrivacyNote: the short note about who can see this chat.
function PrivacyNote({ otherUserId, otherUserName }) {
  return (
    <p className="mt-3 rounded-lg bg-[#efe6d6] px-4 py-2 text-xs text-[#6d7660]">
      Only you and{' '}
      <a href={'#/profile/' + otherUserId} className="font-semibold underline">
        {otherUserName}
      </a>{' '}
      can read this chat. An admin reads it only if one of you opens a dispute.
    </p>
  )
}

export default PrivacyNote
