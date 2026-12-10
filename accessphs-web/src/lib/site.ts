/** Brand and site constants. The full legal name is used next to "Access PHS" everywhere (audit §10, §11). */
export const site = {
  name: 'Access PHS',
  legalName: 'Access Providence Healthcare Systems',
  fullName: 'Access Providence Healthcare Systems (Access PHS)',
  tagline: 'Digital Health Infrastructure for African Healthcare',
  description:
    'Access Providence Healthcare Systems (Access PHS) builds AccessEMR, Access Pharmacy, Access Billing, Access Telemedicine and Access Lab: one connected platform for hospitals, clinics, labs and pharmacies across Africa.',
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
