// ReportList: one ReportCard per report, oldest first.
import ReportCard from './ReportCard.jsx'

function ReportList({ reports, userNames, acceptances, onAction }) {
  if (reports.length === 0) {
    return <p className="rounded-2xl border-2 border-dashed border-[#c8b48a] p-10 text-center text-[#7f8b6a]">Nothing here. All clear!</p>
  }

  return (
    <ul className="flex flex-col gap-3">
      {reports.map((report) => (
        <ReportCard
          key={report.id}
          report={report}
          userNames={userNames}
          acceptances={acceptances}
          onAction={onAction}
        />
      ))}
    </ul>
  )
}

export default ReportList
