// Small helpers that turn raw values from the API into text for the screen.
// "export" lets other files import them: import { peso } from '../utils/format.js'

// 150 -> "₱150"
export function peso(value) {
  return '₱' + Number(value).toLocaleString('en-PH', { maximumFractionDigits: 2 })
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
