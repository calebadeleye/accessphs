/**
 * Reads an invoice number the way people type it (same rules as the API's Reference::parseInvoice):
 * any case, with or without "INV", spaces or dashes, leading zeros or the year. The 4-character
 * ending is required. Returns the tidy number to show while typing, or null if it isn't complete yet.
 */
const ENDING = '[2-9A-HJ-NP-Z]{4}'

export function parseInvoiceNumber(input: string): { full: string | null; display: string } | null {
  const s = input
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, ' ')
    .trim()
    .replace(/^INV\s*/, '')
  const m = s.match(new RegExp(`^(?:(\\d{4})\\s*)?(\\d{1,4})\\s*(${ENDING})$`)) ?? s.replace(/ /g, '').match(new RegExp(`^(\\d{4})?(\\d{1,4})(${ENDING})$`))
  if (!m) return null
  const [, year, num, ending] = m
  const n = num.padStart(4, '0')
  return year ? { full: `INV-${year}-${n}-${ending}`, display: `INV-${year}-${n}-${ending}` } : { full: null, display: `INV-····-${n}-${ending}` }
}
