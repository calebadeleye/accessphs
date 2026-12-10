const TZ = 'Africa/Lagos'

export function money(amount: number, currency = 'NGN') {
  return new Intl.NumberFormat('en-NG', { style: 'currency', currency, minimumFractionDigits: 2 }).format(amount)
}

export function date(value: string | null | undefined) {
  if (!value) return '—'
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: TZ }).format(new Date(value))
}

export function dateTime(value: string | null | undefined) {
  if (!value) return '—'
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: TZ }).format(new Date(value))
}

/** "3h ago", "2d ago"; falls back to a date after a week. */
export function ago(value: string | null | undefined, now = Date.now()) {
  if (!value) return '—'
  const s = Math.round((now - new Date(value).getTime()) / 1000)
  if (s < 60) return 'just now'
  if (s < 3600) return `${Math.floor(s / 60)}m ago`
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`
  if (s < 7 * 86400) return `${Math.floor(s / 86400)}d ago`
  return date(value)
}

export const titleCase = (s: string) => s.replace(/[_-]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase())

/** Value for <input type="date">. */
export const toDateInput = (v: string | null | undefined) => (v ? v.slice(0, 10) : '')

/** Value for <input type="datetime-local"> in Lagos time. */
export function toDateTimeInput(v: string | null | undefined) {
  if (!v) return ''
  const d = new Date(v)
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(d)
  const get = (t: string) => parts.find(p => p.type === t)?.value
  return `${get('year')}-${get('month')}-${get('day')}T${get('hour')}:${get('minute')}`
}

/** Whether an ISO time is in the future, or less than `withinMs` ago. Kept out of components (the purity lint rule). */
export const isFuture = (v: string | null | undefined) => !!v && new Date(v).getTime() > Date.now()
export const isWithin = (v: string | null | undefined, withinMs: number) => !!v && Date.now() - new Date(v).getTime() < withinMs

/**
 * Converts a Lagos wall-clock value from a date or datetime-local input to a UTC ISO string.
 * The API also converts offsets to UTC (StoresUtc), but sending UTC keeps requests unambiguous.
 */
export function lagosToUtc(value: string | null | undefined, timeForDates = '12:00') {
  if (!value) return null
  const local = value.length === 10 ? `${value}T${timeForDates}` : value
  return new Date(`${local}:00+01:00`).toISOString()
}
