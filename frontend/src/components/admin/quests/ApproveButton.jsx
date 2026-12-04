// ApproveButton: approves one pending quest.
function ApproveButton({ busy, onApprove }) {
  return (
    <button
      type="button"
      disabled={busy}
      onClick={onApprove}
      className="rounded-full bg-[#1f3a30] px-5 py-2 text-sm font-semibold text-[#f4efe6] hover:bg-[#2c5143] disabled:opacity-40"
    >
      Approve and post
    </button>
  )
}

export default ApproveButton
