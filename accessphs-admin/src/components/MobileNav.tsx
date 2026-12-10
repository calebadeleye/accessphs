'use client'

import { useState, type ReactNode } from 'react'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { Menu, X } from 'lucide-react'
import { withBase } from '@/lib/paths'

/** Top bar with a slide-down menu below the lg breakpoint. Closes on navigation. */
export function MobileNav({ children, account }: { children: ReactNode; account: ReactNode }) {
  const path = usePathname()
  const [openOn, setOpenOn] = useState<string | null>(null)
  const open = openOn === path

  return (
    <div className="sticky top-0 z-40 bg-navy text-white lg:hidden">
      <div className="flex items-center justify-between px-4 py-3">
        <span className="flex items-center gap-2.5 font-display font-bold">
          <Image src={withBase('/brand/logo-mark.png')} alt="" width={28} height={28} />
          Back office
        </span>
        <button
          type="button"
          className="rounded-full p-2 hover:bg-white/10"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpenOn(open ? null : path)}
        >
          {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
        </button>
      </div>
      {open ? (
        <div id="mobile-menu" className="max-h-[calc(100dvh-3.5rem)] overflow-y-auto border-t border-white/10 px-3 pb-4 pt-3">
          <nav aria-label="Main">{children}</nav>
          <div className="mt-4 border-t border-white/10 pt-3">{account}</div>
        </div>
      ) : null}
    </div>
  )
}
