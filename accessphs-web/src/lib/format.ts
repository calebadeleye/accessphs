export const money = (n: number, currency = 'NGN') =>
  new Intl.NumberFormat('en-NG', { style: 'currency', currency, maximumFractionDigits: 2 }).format(n)

export const longDate = (s: string) =>
  new Date(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Lagos' })

export const shortDate = (s: string) =>
  new Date(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Africa/Lagos' })

/** "Dr. Adaeze Nwosu" → "AN", "Adebukola M. Ogundoyin, MD, MPH" → "AO" (first and last name, titles and suffixes dropped). */
export const initials = (name: string) => {
  const words = name
    .split(',')[0]
    .replace(/^(Dr|Engr|Prof|Mr|Mrs|Ms)\.?\s+/i, '')
    .split(/\s+/)
    .filter(w => /^[A-Za-z]/.test(w) && !/^[A-Z]\.?$/.test(w))
  if (!words.length) return '?'
  const first = words[0][0]
  const last = words.length > 1 ? words[words.length - 1][0] : ''
  return (first + last).toUpperCase()
}
