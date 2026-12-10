import type { Metadata } from 'next'
import { getLeaders, getStats, getValues } from '@/lib/content'
import { initials } from '@/lib/format'
import { site } from '@/lib/site'
import { CtaBanner, PageHero, StatStrip } from '@/components/sections/Blocks'
import { TestimonialForm } from '@/components/forms/SmallForms'
import { IconBadge } from '@/components/ui/Icon'
import { JsonLd, breadcrumbLd } from '@/components/JsonLd'
import { SectionDecor } from '@/components/decor/SectionDecor'
import { photos } from '@/content/photos'

export const metadata: Metadata = {
  title: 'About Access Providence Healthcare Systems',
  description:
    'Access Providence Healthcare Systems (Access PHS) is a Lagos-based health technology company building digital health infrastructure for African hospitals, clinics, labs and pharmacies. Meet the team and our values.',
  alternates: { canonical: '/about' }
}

const valueIcons = ['wifi', 'shield', 'sparkles', 'users'] as const

export default async function AboutPage() {
  const [values, leaders, stats] = await Promise.all([getValues(), getLeaders(), getStats()])
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'About', path: '/about' }])} />
      <PageHero
        photo={photos.pharmacyConsult}
        eyebrow="About us"
        plain="Building the digital backbone of"
        accent="African healthcare."
        lead={`${site.legalName} (Access PHS) is a health technology company headquartered in Lagos, Nigeria. We build the software that lets hospitals, clinics, labs and pharmacies keep one record per patient, work through unreliable connectivity, and get paid for the care they deliver.`}
      />
      <div className="mt-10">
        <StatStrip stats={stats} />
      </div>

      <section className="container-page relative isolate mt-24" aria-labelledby="values-heading">
        <SectionDecor variant="leaf-right" />
        <h2 id="values-heading" className="text-[2.15rem] font-normal sm:text-5xl">
          What we <span className="accent-word">stand for</span>
        </h2>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2">
          {values.map((v, i) => (
            <li key={v.id} className="glass rounded-[var(--radius-card)] p-7">
              <IconBadge name={valueIcons[i % valueIcons.length]} />
              <h3 className="mt-6 text-2xl font-bold">{v.title}</h3>
              <p className="mt-3 leading-relaxed text-muted">{v.description}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-page relative isolate mt-24" aria-labelledby="team-heading">
        <SectionDecor variant="pulse" />
        <h2 id="team-heading" className="text-[2.15rem] font-normal sm:text-5xl">
          The people <span className="accent-word">behind it</span>
        </h2>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {leaders.map(l => (
            <li key={l.id} className="glass flex gap-5 rounded-[var(--radius-card)] p-6">
              <span className="inline-flex size-16 shrink-0 items-center justify-center rounded-full bg-navy font-display text-xl font-bold text-white" aria-hidden>
                {initials(l.name)}
              </span>
              <div>
                <h3 className="font-sans text-lg font-bold tracking-normal">{l.name}</h3>
                <p className="text-sm font-semibold text-accent">{l.role}</p>
                <p className="mt-2 text-[0.93rem] leading-relaxed text-muted">{l.bio}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section id="share" className="container-page relative isolate mt-24 scroll-mt-28" aria-labelledby="share-heading">
        <SectionDecor variant="care" />
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.4fr]">
          <div>
            <p className="eyebrow">Already a client?</p>
            <h2 id="share-heading" className="mt-4 text-3xl font-normal sm:text-4xl">
              Share your <span className="accent-word">experience</span>
            </h2>
            <p className="mt-4 text-muted">Tell other facilities what changed for you. We review every story before publishing it.</p>
          </div>
          <TestimonialForm />
        </div>
      </section>
      <CtaBanner />
    </>
  )
}
