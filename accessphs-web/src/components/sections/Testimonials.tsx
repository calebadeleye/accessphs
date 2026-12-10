'use client'

import { useState } from 'react'
import { ArrowLeft, ArrowRight, Quote } from 'lucide-react'
import type { Testimonial } from '@/lib/types'
import { initials } from '@/lib/format'

export function TestimonialCarousel({ items }: { items: Testimonial[] }) {
  const [i, setI] = useState(0)
  if (!items.length) return null
  const t = items[i]
  const go = (d: number) => setI(v => (v + d + items.length) % items.length)
  const meta = [t.role, t.organisation].filter(Boolean).join(', ') || (t.audience === 'PATIENT' ? 'Patient' : 'Healthcare professional')

  return (
    <div className="flex flex-col gap-5" aria-roledescription="carousel" aria-label="Client stories">
      <div className="flex items-center gap-3 sm:gap-5">
        <button
          type="button"
          onClick={() => go(-1)}
          className="glass-strong hidden size-12 shrink-0 items-center justify-center rounded-full sm:inline-flex"
          aria-label="Previous story"
        >
          <ArrowLeft className="size-5" />
        </button>
        <figure
          key={t.id}
          className="glass-strong min-h-64 flex-1 animate-rise rounded-[var(--radius-card)] p-7 sm:p-9"
          aria-roledescription="slide"
          aria-label={`${i + 1} of ${items.length}`}
        >
          <div className="flex items-center gap-4">
            <span className="inline-flex size-14 items-center justify-center rounded-full bg-navy font-display text-lg font-bold text-white" aria-hidden>
              {initials(t.name)}
            </span>
            <figcaption>
              <p className="font-display text-lg font-bold">{t.name}</p>
              <p className="text-sm text-muted">{meta}</p>
            </figcaption>
            <Quote className="ml-auto size-8 text-accent-bright" aria-hidden />
          </div>
          <blockquote className="mt-6 text-xl leading-relaxed text-ink sm:text-[1.4rem]">“{t.quote}”</blockquote>
        </figure>
        <button
          type="button"
          onClick={() => go(1)}
          className="glass-strong hidden size-12 shrink-0 items-center justify-center rounded-full sm:inline-flex"
          aria-label="Next story"
        >
          <ArrowRight className="size-5" />
        </button>
      </div>
      <div className="flex items-center justify-center gap-3">
        <button type="button" onClick={() => go(-1)} className="glass-strong inline-flex size-11 items-center justify-center rounded-full sm:hidden" aria-label="Previous story">
          <ArrowLeft className="size-5" />
        </button>
        <div className="flex gap-1.5">
          {items.map((it, k) => (
            <button
              key={it.id}
              type="button"
              onClick={() => setI(k)}
              aria-label={`Show story ${k + 1}`}
              aria-current={k === i}
              className="flex h-6 items-center"
            >
              <span className={`block h-1.5 rounded-full transition-all ${k === i ? 'w-7 bg-navy' : 'w-1.5 bg-ink/25'}`} />
            </button>
          ))}
        </div>
        <button type="button" onClick={() => go(1)} className="glass-strong inline-flex size-11 items-center justify-center rounded-full sm:hidden" aria-label="Next story">
          <ArrowRight className="size-5" />
        </button>
      </div>
    </div>
  )
}
