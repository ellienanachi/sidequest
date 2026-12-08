// PayForm: pick GCash, Maya, QR Ph or cash on delivery and pay the reward into escrow.
// No real money moves: the backend only records the payment and its status.
import { useState } from 'react'
import { peso } from '../../utils/format.js'

// Riley's PaymentService accepts these methods.
const METHODS = [
  { value: 'gcash', label: 'GCash' },
  { value: 'maya', label: 'Maya' },
  { value: 'qrph', label: 'QR Ph' },
  { value: 'cod', label: 'Cash' },
]

function PayForm({ amount, buttonLabel, onPay, onCancel }) {
  const [method, setMethod] = useState('gcash')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await onPay(method)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-3 rounded-xl bg-[#efe6d6] p-4 text-sm">
      <p className="font-semibold text-[#1f3a30]">Pay with</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {METHODS.map((option) => (
          <label
            key={option.value}
            className={
              'cursor-pointer rounded-full border px-4 py-1.5 font-semibold ' +
              (option.value === method ? 'border-[#1f3a30] bg-[#1f3a30] text-[#f4efe6]' : 'border-[#c8b48a] bg-white')
            }
          >
            <input
              type="radio"
              name="method"
              value={option.value}
              checked={option.value === method}
              onChange={() => setMethod(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
      <p className="mt-3 text-[#6d7660]">
        <strong className="text-[#1f3a30]">{peso(amount)}</strong> waits in escrow until you confirm the work.
        <br />
        Test mode: no real money moves.
      </p>
      {error && <p className="mt-2 text-[#b83f45]">{error}</p>}
      <div className="mt-3 flex justify-end gap-2">
        {onCancel && (
          <button type="button" onClick={onCancel} className="rounded-full px-4 py-1.5 hover:bg-[#fbf8f2]">
            Not now
          </button>
        )}
        <button type="submit" disabled={busy} className="rounded-full bg-[#1f3a30] px-4 py-1.5 font-semibold text-[#f4efe6] disabled:opacity-50">
          {busy ? 'Paying...' : buttonLabel}
        </button>
      </div>
    </form>
  )
}

export default PayForm
