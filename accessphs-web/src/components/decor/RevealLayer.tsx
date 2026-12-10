'use client'

import { useEffect, useRef, type ReactNode } from 'react'

/*
 * A decor layer that marks itself data-inview once it scrolls into view, which starts the
 * drift-in and idle motion (globals.css). It observes only after it has hydrated, so React never
 * sees an attribute it didn't render. The hidden state only applies under @media (scripting: enabled).
 */
export function RevealLayer({ className, children }: { className: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    // Tells the CSS safety net (globals.css) that reveal is running, so it stays out of the way.
    document.documentElement.setAttribute('data-reveal-ready', '')
    const el = ref.current
    if (!el) return
    if (!('IntersectionObserver' in window)) {
      el.setAttribute('data-inview', '')
      return
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          el.setAttribute('data-inview', '')
          io.disconnect()
        }
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.05 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={ref} aria-hidden data-reveal className={className}>
      {children}
    </div>
  )
}
