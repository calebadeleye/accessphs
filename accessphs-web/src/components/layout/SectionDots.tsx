'use client'

import { useEffect, useState } from 'react'

/**
 * The reference's vertical side navigation: one dot per section, the current one labelled.
 * Only on very wide screens, where it sits in the empty margin and never covers content.
 */
export function SectionDots({ items }: { items: { id: string; label: string }[] }) {
  const [active, setActive] = useState(items[0]?.id)

  useEffect(() => {
    const els = items.map(i => document.getElementById(i.id)).filter((e): e is HTMLElement => !!e)
    const io = new IntersectionObserver(
      entries => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id)
      },
      { rootMargin: '-45% 0px -50% 0px' }
    )
    els.forEach(e => io.observe(e))
    return () => io.disconnect()
  }, [items])

  return (
    <nav aria-label="On this page" className="fixed left-5 top-1/2 z-30 hidden -translate-y-1/2 min-[1380px]:block">
      <ul className="relative grid gap-5 before:absolute before:bottom-1 before:left-[3.5px] before:top-1 before:w-px before:bg-line">
        {items.map(i => {
          const on = i.id === active
          return (
            <li key={i.id}>
              <a href={`#${i.id}`} aria-current={on ? 'true' : undefined} className="group relative flex items-center gap-3 text-xs">
                <span className={`size-2 rounded-full transition-all duration-300 ${on ? 'scale-125 bg-brand-gold ring-4 ring-brand-gold/20' : 'bg-line group-hover:bg-muted'}`} />
                <span
                  className={`whitespace-nowrap rounded-full bg-white/95 px-2 py-0.5 shadow-sm transition-opacity duration-300 ${
                    on ? 'font-semibold text-ink opacity-0 group-hover:opacity-100 2xl:opacity-100 2xl:shadow-none' : 'text-muted opacity-0 group-hover:opacity-100'
                  }`}
                >
                  {i.label}
                </span>
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
