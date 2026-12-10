import Link from 'next/link'
import { cacheLife } from 'next/cache'
import { site } from '@/lib/site'
import { Logo } from './Logo'

const columns = [
  {
    title: 'Products',
    links: [
      { href: '/products/accessemr-platform', label: 'AccessEMR Platform' },
      { href: '/products/access-pharmacy', label: 'Access Pharmacy' },
      { href: '/products/access-billing', label: 'Access Billing' },
      { href: '/products/access-telemedicine', label: 'Access Telemedicine' },
      { href: '/products/access-lab', label: 'Access Lab' }
    ]
  },
  {
    title: 'Company',
    links: [
      { href: '/about', label: 'About us' },
      { href: '/milestones', label: 'Milestones' },
      { href: '/newsroom', label: 'Newsroom' },
      { href: '/careers', label: 'Careers' },
      { href: '/resources', label: 'Resources' }
    ]
  },
  {
    title: 'Clients',
    links: [
      { href: '/contact', label: 'Book a demo' },
      { href: '/make-payment', label: 'Pay an invoice' },
      { href: '/contact#support', label: 'Support' },
      { href: '/privacy', label: 'Privacy notice' }
    ]
  }
]

export async function Footer() {
  'use cache'
  cacheLife('days')
  const year = new Date().getFullYear()
  return (
    <footer className="mt-24 border-t border-white/70 bg-white/40 backdrop-blur-md">
      <div className="container-page grid gap-12 py-14 lg:grid-cols-[1.3fr_2fr]">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-5 text-[0.95rem] leading-relaxed text-muted">
            {site.legalName} (Access PHS) builds digital health infrastructure for hospitals, clinics, labs and pharmacies across Africa.
          </p>
          <address className="mt-6 space-y-1.5 text-[0.95rem] not-italic">
            <p>
              {site.address.street}, {site.address.city}, {site.address.country}
            </p>
            <p>
              <a href={`mailto:${site.email}`} className="font-medium underline-offset-4 hover:underline">
                {site.email}
              </a>
            </p>
            <p>
              <a href={site.phoneHref} className="font-medium underline-offset-4 hover:underline">
                {site.phone}
              </a>
            </p>
          </address>
        </div>
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
          {columns.map(col => (
            <div key={col.title}>
              <h2 className="font-sans text-xs font-normal uppercase tracking-[0.16em] text-muted">{col.title}</h2>
              <ul className="mt-4 space-y-1">
                {col.links.map(l => (
                  <li key={l.href}>
                    <Link href={l.href} className="inline-block py-1.5 text-[0.95rem] text-ink-soft hover:text-ink">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-line/70">
        <div className="container-page flex flex-col gap-3 py-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {site.legalName}. All rights reserved.
          </p>
          <p className="flex items-center gap-3">
            <span className="h-px w-10 bg-accent-bright" aria-hidden />
            Digital health infrastructure for Africa
          </p>
        </div>
      </div>
    </footer>
  )
}
