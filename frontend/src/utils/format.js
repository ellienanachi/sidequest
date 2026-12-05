// Small helpers that turn raw values from the API into text for the screen.
// "export" lets other files import them: import { peso } from '../utils/format.js'

// 150 -> "₱150", 1.5 -> "₱1.50" (centavos always get two digits)
export function peso(value) {
  const amount = Number(value)
  const digits = Number.isInteger(amount) ? 0 : 2
  return '₱' + amount.toLocaleString('en-PH', { minimumFractionDigits: digits, maximumFractionDigits: 2 })
}

// "MEDIUM" -> "Medium"
export function titleCase(word) {
  return word ? word.charAt(0) + word.slice(1).toLowerCase() : ''
}

// "Mary Mendoza" -> "Mary M." like the Figma cards
export function shortName(name) {
  const parts = (name || '').split(' ').filter(Boolean)
  return parts.length > 1 ? parts[0] + ' ' + parts[parts.length - 1][0] + '.' : name
}

// "2026-12-07T17:00:00" -> "Dec 7, 2026"
export function shortDate(value) {
  return new Date(value).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })
}

// "2026-12-07T17:00:00" -> "Dec 7, 5:00 PM"
export function dateTime(value) {
  return new Date(value).toLocaleString('en-PH', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

// "IN_PROGRESS" -> "In progress"
export function statusLabel(status) {
  return titleCase((status || '').replaceAll('_', ' '))
}

// A Date -> "2026-12-07T17:00", the format a datetime-local input uses (in local time).
export function toInputDateTime(date) {
  const pad = (n) => String(n).padStart(2, '0')
  return (
    date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate()) +
    'T' + pad(date.getHours()) + ':' + pad(date.getMinutes())
  )
}

// A deadline a few days from now at 5:00 PM, as the starting value of deadline inputs.
export function defaultDeadline(daysFromNow = 3) {
  const date = new Date()
  date.setDate(date.getDate() + daysFromNow)
  date.setHours(17, 0, 0, 0)
  return toInputDateTime(date)
}
