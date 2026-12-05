// ReportTargetLink: turns targetType and targetId into a name or link (USER opens Profile).
// userNames: {3: "Carlo Dizon"}, acceptances: {1: {questId, questTitle, adventurerName}}
const LINK = 'font-semibold text-[#1f3a30] underline'

function ReportTargetLink({ targetType, targetId, userNames, acceptances }) {
  if (targetType === 'USER') {
    return (
      <a href={'#/profile/' + targetId} className={LINK}>
        {userNames[targetId] || 'User #' + targetId}
      </a>
    )
  }

  if (targetType === 'QUEST') {
    return (
      <a href={'#/quests/' + targetId} className={LINK}>
        Quest #{targetId}
      </a>
    )
  }

  const acceptance = acceptances[targetId]
  if (!acceptance) return <span className="font-semibold">Acceptance #{targetId}</span>
  return (
    <span>
      the job on{' '}
      <a href={'#/quests/' + acceptance.questId} className={LINK}>
        {acceptance.questTitle}
      </a>{' '}
      (adventurer: {acceptance.adventurerName})
    </span>
  )
}

export default ReportTargetLink
