/** Brand and site constants. The full legal name is used next to "Access PHS" everywhere (audit §10, §11). */
export const site = {
  name: 'Access PHS',
  legalName: 'Access Providence Healthcare Systems',
  fullName: 'Access Providence Healthcare Systems (Access PHS)',
  tagline: 'Digital Health Infrastructure for African Healthcare',
  description:
    'Access PHS builds AccessEMR for hospitals and clinics and Access Lab for laboratories: one connected patient record for healthcare across Africa.',
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://accessphs.com').replace(/\/$/, ''),
  email: 'sales@accessphs.com',
  phone: '+234 706 846 8368',
  phoneHref: 'tel:+2347068468368',
  whatsappHref: 'https://wa.me/2347068468368',
  address: { street: 'Victoria Island', city: 'Lagos', country: 'Nigeria', countryCode: 'NG' },
  hours: 'Monday to Friday, 9:00 to 18:00 WAT',
  responseTime: 'within one business day',
  social: {
    linkedin: process.env.NEXT_PUBLIC_LINKEDIN_URL ?? '',
    x: process.env.NEXT_PUBLIC_X_URL ?? ''
  }
} as const

export const nav = [
  { href: '/products', label: 'Products' },
  { href: '/about', label: 'About' },
  { href: '/milestones', label: 'Milestones' },
  { href: '/newsroom', label: 'Newsroom' },
  { href: '/careers', label: 'Careers' },
  { href: '/contact', label: 'Contact' }
] as const

/**
 * What people can book a demo of today. Hospital/Clinic and Laboratory are live; Pharmacy is still
 * being built, so it is offered as early access. Keep in step with the admin app's lead form.
 */
export const demoOptions = [
  'Hospital / Clinic (AccessEMR)',
  'Laboratory (Access Lab)',
  'Pharmacy (in development: early access)',
  'Hospital / Clinic and Laboratory',
  'Not sure yet'
] as const

/** Picks the demo option for a product page's "Book a demo" link (?interest=<product name>). */
export function demoOptionFor(interest: string): string {
  const s = interest.toLowerCase()
  if ((demoOptions as readonly string[]).includes(interest)) return interest
  if (s.includes('lab')) return demoOptions[1]
  if (s.includes('pharm')) return demoOptions[2]
  if (s.includes('emr') || s.includes('hospital') || s.includes('clinic')) return demoOptions[0]
  return ''
}

/** Shortens text for a meta description (Google shows about 155 characters), ending on a whole word. */
export function metaText(text: string, max = 155): string {
  const t = text.replace(/\s+/g, ' ').trim()
  if (t.length <= max) return t
  const cut = t.slice(0, max - 1)
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:.\u2014-]+$/, '')}…`
}
