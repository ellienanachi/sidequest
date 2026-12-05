// PayForm: pick GCash, Maya or QR Ph and pay. Shows the amount plus that method's fee.
// Used to fund a quest's escrow and to buy a Guild Pass. No real money moves:
// the backend uses a simulated payment gateway.
import { useState } from 'react'
import { peso } from '../../utils/format.js'

// The same stand-in rates as RewardRules on the backend.
const METHODS = [
  { value: 'GCASH', label: 'GCash', rate: 0.025 },
  { value: 'MAYA', label: 'Maya', rate: 0.02 },
  { value: 'QR_PH', label: 'QR Ph', rate: 0.015 },
]

function PayForm({ amount, buttonLabel, onPay, onCancel }) {
  const [method, setMethod] = useState('GCASH')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const rate = METHODS.find((m) => m.value === method).rate
  const fee = Math.round(Number(amount) * rate * 100) / 100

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
        {peso(amount)} + {peso(fee)} processing fee = <strong className="text-[#1f3a30]">{peso(Number(amount) + fee)}</strong>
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
