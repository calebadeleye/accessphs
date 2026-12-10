'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { ArrowRight, Menu, X } from 'lucide-react'
import { nav, site } from '@/lib/site'
import { Logo } from './Logo'

export function Header() {
  const pathname = usePathname()
  // The menu remembers the path it was opened on, so navigating anywhere closes it without an effect.
  const [openedAt, setOpenedAt] = useState<string | null>(null)
  const open = openedAt === pathname
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Lock page scroll while the mobile menu is open.
  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : ''
  }, [open])

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`)

  return (
    <header className={`sticky top-0 pt-3 ${open ? 'z-[60]' : 'z-40'}`}>
      <div className="container-page">
        <div
          className={`flex h-16 items-center justify-between gap-4 rounded-full pl-4 pr-2 transition-all duration-300 sm:pl-5 ${
            scrolled || open ? 'glass-strong' : 'border border-transparent'
          }`}
        >
          <Logo />

          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {nav.map(item => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive(item.href) ? 'page' : undefined}
                    className={`relative whitespace-nowrap rounded-full px-2.5 py-2 text-[0.9rem] font-medium xl:px-4 transition-colors hover:text-ink ${
                      isActive(item.href) ? 'text-ink' : 'text-ink-soft/80'
                    }`}
                  >
                    {item.label}
                    {isActive(item.href) && (
                      <span className="absolute inset-x-2.5 -bottom-0.5 h-0.5 xl:inset-x-4 rounded-full bg-accent-bright" aria-hidden />
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/make-payment"
              className="hidden whitespace-nowrap rounded-full px-4 py-2 text-[0.92rem] font-medium text-ink-soft/80 hover:text-ink md:inline-flex lg:hidden xl:inline-flex"
            >
              Pay an invoice
            </Link>
            <Link
              href="/contact"
              className="group hidden min-h-12 items-center gap-2.5 whitespace-nowrap rounded-full bg-navy pl-5 pr-1.5 text-[0.92rem] font-semibold text-white transition-colors hover:bg-navy-deep sm:inline-flex"
            >
              Book a demo
              <span className="inline-flex size-9 items-center justify-center rounded-full bg-white/15 transition-transform group-hover:translate-x-0.5">
                <ArrowRight className="size-4" aria-hidden />
              </span>
            </Link>
            <button
              type="button"
              className="inline-flex size-12 items-center justify-center rounded-full bg-white/70 text-ink lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
              onClick={() => setOpenedAt(open ? null : pathname)}
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu: a full sheet with large touch targets, designed for phones rather than a squeezed desktop nav (audit §8). */}
      <div
        id="mobile-menu"
        hidden={!open}
        className="fixed inset-x-0 bottom-0 top-[5.5rem] z-30 overflow-y-auto bg-canvas/95 backdrop-blur-xl lg:hidden"
      >
        <nav aria-label="Mobile" className="container-page flex min-h-full flex-col pb-10 pt-4">
          <ul className="divide-y divide-line">
            {[{ href: '/', label: 'Home' }, ...nav, { href: '/make-payment', label: 'Pay an invoice' }].map(item => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={pathname === item.href ? 'page' : undefined}
                  onClick={() => setOpenedAt(null)}
                  className="flex items-center justify-between py-4 font-display text-2xl font-semibold tracking-tight"
                >
                  {item.label}
                  <ArrowRight className="size-5 text-muted" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-auto pt-8">
            <Link
              href="/contact"
              className="flex min-h-14 w-full items-center justify-center rounded-full bg-navy text-base font-semibold text-white"
            >
              Book a demo
            </Link>
            <p className="mt-4 text-center text-sm text-muted">
              Or call <a className="font-semibold text-ink underline" href={site.phoneHref}>{site.phone}</a>
            </p>
          </div>
        </nav>
      </div>
    </header>
  )
}
