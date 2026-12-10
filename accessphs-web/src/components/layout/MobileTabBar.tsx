'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { ArrowUpRight, Briefcase, CalendarPlus, CreditCard, Flag, Home, LayoutGrid, Mail, Menu, Newspaper, Phone, Shield, Users, X } from 'lucide-react'
import { site } from '@/lib/site'

/*
 * Phone and tablet navigation, styled like a native app: a tab bar fixed to the bottom of the
 * screen (inside the safe area on phones with a home indicator) and a "More" sheet for the
 * remaining pages. Hidden from the lg breakpoint, where the top navigation takes over.
 */
const tabs = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/products', label: 'Products', icon: LayoutGrid },
  { href: '/contact', label: 'Book demo', icon: CalendarPlus, primary: true },
  { href: '/make-payment', label: 'Pay', icon: CreditCard }
] as const

const more = [
  { href: '/about', label: 'About us', icon: Users },
  { href: '/milestones', label: 'Milestones', icon: Flag },
  { href: '/newsroom', label: 'Newsroom', icon: Newspaper },
  { href: '/careers', label: 'Careers', icon: Briefcase },
  { href: '/contact', label: 'Contact', icon: Mail },
  { href: '/privacy', label: 'Privacy', icon: Shield }
] as const

export function MobileTabBar() {
  const pathname = usePathname()
  // The sheet remembers the page it was opened on, so navigating anywhere closes it.
  const [openedAt, setOpenedAt] = useState<string | null>(null)
  const open = openedAt === pathname

  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : ''
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpenedAt(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`))
  const moreActive = more.some(m => m.href !== '/contact' && isActive(m.href))

  return (
    <>
      {/* More sheet */}
      <div
        className={`fixed inset-0 z-[55] bg-navy-deep/40 backdrop-blur-[2px] transition-opacity duration-300 lg:hidden ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
        onClick={() => setOpenedAt(null)}
        aria-hidden
      />
      <div
        id="more-sheet"
        role="dialog"
        aria-modal="true"
        aria-label="More pages"
        inert={!open}
        className={`fixed inset-x-0 bottom-0 z-[56] rounded-t-[1.75rem] bg-white px-5 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-3 shadow-[0_-20px_50px_-20px_rgb(7_18_54/0.4)] transition-transform duration-300 ease-out lg:hidden ${
          open ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        <div className="mx-auto h-1.5 w-10 rounded-full bg-line" aria-hidden />
        <div className="mt-4 flex items-center justify-between">
          <p className="font-display text-lg font-medium text-ink">More</p>
          <button type="button" onClick={() => setOpenedAt(null)} className="inline-flex size-10 items-center justify-center rounded-full bg-canvas-deep" aria-label="Close">
            <X className="size-5" />
          </button>
        </div>
        <ul className="mt-4 grid grid-cols-3 gap-2.5">
          {more.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                onClick={() => setOpenedAt(null)}
                className={`flex aspect-square flex-col items-center justify-center gap-2 rounded-2xl border text-center text-[0.8rem] font-medium transition active:scale-95 ${
                  isActive(href) ? 'border-brand-blue/30 bg-brand-blue/5 text-brand-blue' : 'border-line bg-[#f6f7fb] text-ink'
                }`}
              >
                <span className="inline-flex size-10 items-center justify-center rounded-full bg-white text-brand-blue shadow-sm">
                  <Icon className="size-5" aria-hidden />
                </span>
                {label}
              </Link>
            </li>
          ))}
        </ul>
        <a href={site.phoneHref} className="mt-4 flex min-h-14 items-center justify-between rounded-2xl bg-navy px-5 text-white active:scale-[0.98]">
          <span className="flex items-center gap-3">
            <Phone className="size-5 text-brand-gold" aria-hidden />
            <span>
              <span className="block text-xs text-white/70">Call or WhatsApp</span>
              <span className="font-semibold">{site.phone}</span>
            </span>
          </span>
          <ArrowUpRight className="size-5 text-white/70" aria-hidden />
        </a>
      </div>

      {/* Tab bar */}
      <nav
        aria-label="App"
        className="fixed inset-x-0 bottom-0 z-[57] border-t border-line/80 bg-white/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
      >
        <ul className="mx-auto grid h-[4.25rem] max-w-xl grid-cols-5 items-stretch px-1">
          {tabs.map(({ href, label, icon: Icon, ...t }) => {
            const on = isActive(href) && !open
            if ('primary' in t) {
              return (
                <li key={href} className="flex items-start justify-center">
                  <Link href={href} aria-current={on ? 'page' : undefined} className="-mt-5 flex flex-col items-center gap-1 active:scale-95">
                    <span className="inline-flex size-14 items-center justify-center rounded-full bg-brand-gold text-navy-deep shadow-[0_10px_24px_-8px_rgb(180_150_0/0.8)] ring-4 ring-white">
                      <Icon className="size-6" aria-hidden />
                    </span>
                    <span className={`text-[0.68rem] font-semibold ${on ? 'text-brand-blue' : 'text-ink'}`}>{label}</span>
                  </Link>
                </li>
              )
            }
            return (
              <li key={href}>
                <Link href={href} aria-current={on ? 'page' : undefined} className="relative flex h-full flex-col items-center justify-center gap-1 active:scale-95">
                  <span className={`inline-flex h-8 w-14 items-center justify-center rounded-full transition-colors ${on ? 'bg-brand-blue/10 text-brand-blue' : 'text-muted'}`}>
                    <Icon className="size-[1.35rem]" strokeWidth={on ? 2.3 : 1.8} aria-hidden />
                  </span>
                  <span className={`text-[0.68rem] ${on ? 'font-semibold text-brand-blue' : 'font-medium text-muted'}`}>{label}</span>
                </Link>
              </li>
            )
          })}
          <li>
            <button
              type="button"
              onClick={() => setOpenedAt(open ? null : pathname)}
              aria-expanded={open}
              aria-controls="more-sheet"
              className="flex h-full w-full flex-col items-center justify-center gap-1 active:scale-95"
            >
              <span className={`inline-flex h-8 w-14 items-center justify-center rounded-full transition-colors ${open || moreActive ? 'bg-brand-blue/10 text-brand-blue' : 'text-muted'}`}>
                {open ? <X className="size-[1.35rem]" aria-hidden /> : <Menu className="size-[1.35rem]" aria-hidden />}
              </span>
              <span className={`text-[0.68rem] ${open || moreActive ? 'font-semibold text-brand-blue' : 'font-medium text-muted'}`}>More</span>
            </button>
          </li>
        </ul>
      </nav>
    </>
  )
}
