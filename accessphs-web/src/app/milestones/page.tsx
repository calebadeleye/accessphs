import type { Metadata } from 'next'
import { cacheLife } from 'next/cache'
import { getMilestones } from '@/lib/content'
import { CtaBanner, PageHero } from '@/components/sections/Blocks'
import { JsonLd, breadcrumbLd } from '@/components/JsonLd'
import { SectionDecor } from '@/components/decor/SectionDecor'

export const metadata: Metadata = {
  title: 'Milestones: from pilot to continental scale',
  description: 'The Access PHS story so far: pilot deployments in South West Nigeria, integrated pharmacy and billing, expansion to 50+ facilities, and the road ahead.',
  alternates: { canonical: '/milestones' }
}

export default async function MilestonesPage() {
  'use cache'
  cacheLife('days')
  const items = await getMilestones()
  const thisYear = String(new Date().getFullYear())
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Milestones', path: '/milestones' }])} />
      <PageHero eyebrow="Milestones" plain="From pilot to" accent="continental scale." lead="Where we’ve been, and where we’re going next." />
      <section className="container-page band band-glow pt-10 sm:pt-12" aria-label="Timeline">
        <SectionDecor variant="pulse" />
        <ol className="relative space-y-5 before:absolute before:bottom-6 before:left-[1.65rem] before:top-6 before:w-px before:bg-gradient-to-b before:from-accent-bright before:to-line sm:before:left-[2.15rem]">
          {items.map(m => {
            const future = m.year > thisYear
            return (
              <li key={m.id} className="relative flex gap-5 sm:gap-8">
                <span
                  className={`relative z-10 inline-flex size-14 shrink-0 items-center justify-center rounded-full font-display text-sm font-bold sm:size-[4.3rem] sm:text-base ${
                    future ? 'border border-dashed border-ink/30 bg-canvas text-muted' : 'bg-navy text-white'
                  }`}
                >
                  {m.year}
                </span>
                <div className={`glass flex-1 rounded-[var(--radius-card)] p-6 sm:p-8 ${future ? 'opacity-80' : ''}`}>
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-accent">{future ? 'Next' : m.year === thisYear ? 'Now' : 'Done'}</p>
                  <h2 className="mt-2 text-2xl font-normal sm:text-3xl">{m.heading}</h2>
                  <p className="mt-2 text-lg leading-relaxed text-muted">{m.body}</p>
                </div>
              </li>
            )
          })}
        </ol>
      </section>
      <CtaBanner />
    </>
  )
}
