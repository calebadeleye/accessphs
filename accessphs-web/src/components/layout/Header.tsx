'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { ArrowRight, Phone } from 'lucide-react'
import { nav, site } from '@/lib/site'
import { Logo } from './Logo'

/*
 * Desktop: a floating pill with the full navigation.
 * Phones and tablets: a slim app bar (logo and a call button) that slides away while scrolling down
 * and comes back on scroll up; navigation lives in the bottom tab bar (MobileTabBar).
 */
export function Header() {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    let lastY = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      setScrolled(y > 8)
      if (Math.abs(y - lastY) > 6) {
        setHidden(y > lastY && y > 120)
        lastY = y
      }
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`)

  return (
    <header className={`sticky top-0 z-40 transition-transform duration-300 lg:pt-3 ${hidden ? 'max-lg:-translate-y-full' : ''}`}>
      <div className="lg:mx-auto lg:w-full lg:max-w-[80rem] lg:px-8">
        <div
          className={`flex items-center justify-between gap-4 transition-all duration-300 max-lg:h-14 max-lg:border-b max-lg:bg-white/90 max-lg:px-4 max-lg:backdrop-blur-xl lg:h-16 lg:rounded-full lg:pl-5 lg:pr-2 ${
            scrolled ? 'glass-strong max-lg:border-line max-lg:shadow-none' : 'max-lg:border-transparent lg:border lg:border-transparent'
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
                    className={`relative whitespace-nowrap rounded-full px-2.5 py-2 text-[0.9rem] font-medium transition-colors hover:text-ink xl:px-4 ${
                      isActive(item.href) ? 'text-ink' : 'text-ink-soft/80'
                    }`}
                  >
                    {item.label}
                    {isActive(item.href) && <span className="absolute inset-x-2.5 -bottom-0.5 h-0.5 rounded-full bg-accent-bright xl:inset-x-4" aria-hidden />}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <Link href="/make-payment" className="hidden whitespace-nowrap rounded-full px-4 py-2 text-[0.92rem] font-medium text-ink-soft/80 hover:text-ink xl:inline-flex">
              Pay an invoice
            </Link>
            <Link
              href="/contact"
              className="group hidden min-h-12 items-center gap-2.5 whitespace-nowrap rounded-full bg-navy pl-5 pr-1.5 text-[0.92rem] font-semibold text-white transition-colors hover:bg-navy-deep lg:inline-flex"
            >
              Book a demo
              <span className="inline-flex size-9 items-center justify-center rounded-full bg-white/15 transition-transform group-hover:translate-x-0.5">
                <ArrowRight className="size-4" aria-hidden />
              </span>
            </Link>
            <a
              href={site.phoneHref}
              className="inline-flex size-10 items-center justify-center rounded-full bg-brand-blue/10 text-brand-blue active:scale-95 lg:hidden"
              aria-label={`Call ${site.phone}`}
            >
              <Phone className="size-[1.1rem]" aria-hidden />
            </a>
          </div>
        </div>
      </div>
    </header>
  )
}
