// ReinstateButton: sets a SUSPENDED or BANNED user back to ACTIVE.
function ReinstateButton({ busy, onReinstate }) {
  return (
    <button
      type="button"
      disabled={busy}
      onClick={onReinstate}
      className="rounded-full bg-[#1f3a30] px-4 py-1.5 text-sm font-semibold text-[#f4efe6] hover:bg-[#2c5143] disabled:opacity-40"
    >
      Reinstate
    </button>
  )
}

export default ReinstateButton
