import Image from 'next/image'
import { SectionDecor } from '@/components/decor/SectionDecor'
import { photos, type Photo } from '@/content/photos'
import Link from 'next/link'
import { ArrowUpRight, Play } from 'lucide-react'
import type { JourneyStep, Product, Stat } from '@/lib/types'
import { productDetails } from '@/content/products'
import { Icon, IconBadge } from '@/components/ui/Icon'
import { StatusTag } from '@/components/ui/Heading'
import { ButtonLink } from '@/components/ui/Button'
import { DnaHelix } from '@/components/decor/DnaHelix'

/** Glass stats strip under the hero, from the concept's "500K+ / 98% / 4.9" band. */
export function StatStrip({ stats }: { stats: Stat[] }) {
  const icons = ['activity', 'sparkles', 'building', 'shield'] as const
  return (
    <section aria-label="Access PHS in numbers" className="container-page band band-glow py-10 sm:py-14">
      <dl className="glass grid grid-cols-2 gap-y-6 rounded-[var(--radius-card)] px-5 py-6 sm:px-8 lg:grid-cols-4">
        {stats.slice(0, 4).map((s, i) => (
          <div key={s.id} className={`flex items-center gap-4 ${i > 0 ? 'lg:border-l lg:border-line/70 lg:pl-8' : ''}`}>
            <span className="hidden sm:block">
              <IconBadge name={icons[i % icons.length]} size="sm" />
            </span>
            <div>
              <dd className="font-display text-3xl font-bold tracking-tight sm:text-[2.1rem]">{s.value}</dd>
              <dt className="mt-0.5 text-sm text-muted">{s.label}</dt>
            </div>
          </div>
        ))}
      </dl>
    </section>
  )
}

/** Product card styled like the concept's program cards: glass, icon, arrow chip, short copy. */
export function ProductCard({ product, featured = false }: { product: Product; featured?: boolean }) {
  const detail = productDetails[product.id]
  return (
    <Link
      href={`/products/${product.id}`}
      className={`glass group relative flex h-full flex-col rounded-[var(--radius-card)] p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-float)] ${
        featured ? 'bg-white/70 sm:p-8' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <IconBadge name={detail?.icon ?? 'stethoscope'} />
        <span className="inline-flex size-10 items-center justify-center rounded-full bg-navy text-white transition-transform duration-300 group-hover:rotate-45">
          <ArrowUpRight className="size-4.5" aria-hidden />
        </span>
      </div>
      <div className="mt-8 flex items-center gap-2">
        <StatusTag status={product.status} />
        <span className="text-xs font-medium text-muted">{product.category}</span>
      </div>
      <h3 className={`mt-3 font-bold ${featured ? 'text-3xl' : 'text-[1.45rem]'}`}>{product.name}</h3>
      <p className="mt-2 flex-1 text-[0.95rem] leading-relaxed text-muted">{product.description}</p>
      <ul className="mt-5 flex flex-wrap gap-1.5">
        {product.features.slice(0, 3).map(f => (
          <li key={f} className="rounded-full bg-white/80 px-2.5 py-1 text-xs font-medium text-ink-soft">
            {f}
          </li>
        ))}
      </ul>
    </Link>
  )
}

export function Journey({ steps }: { steps: JourneyStep[] }) {
  const icons = ['users', 'activity', 'stethoscope', 'flask', 'receipt'] as const
  return (
    <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
      {steps.map((s, i) => (
        <li key={s.id} className="glass group flex gap-5 rounded-3xl p-6 transition-colors hover:border-brand-blue/30 lg:flex-col lg:gap-0 lg:p-7">
          <div className="flex shrink-0 items-start justify-between lg:w-full">
            <span className="card-index">{String(i + 1).padStart(2, '0')}</span>
            <span className="hidden opacity-60 transition-opacity group-hover:opacity-100 lg:block">
              <Icon name={icons[i % icons.length]} className="size-5 text-accent" />
            </span>
          </div>
          <div className="lg:mt-8">
            <h3 className="text-xl font-medium">{s.title}</h3>
            <p className="mt-2 text-[0.93rem] leading-relaxed text-muted">{s.description}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}

/** Dark call-to-action banner, the concept's "Your healthier journey starts today" block. */
export function CtaBanner({
  eyebrow = 'Ready when you are',
  plain = 'See it running on',
  accent = 'your workflow.',
  body = 'A working demo, not a slide deck. Thirty minutes with our team, focused on the modules you need.'
}: {
  eyebrow?: string
  plain?: string
  accent?: string
  body?: string
}) {
  return (
    <section className="container-page band band-grid">
      <div className="relative isolate overflow-hidden rounded-[2rem] bg-navy px-6 py-12 text-white sm:px-12 sm:py-16">
        <div className="absolute -right-24 -top-24 size-[28rem] rounded-full border border-white/10" aria-hidden />
        <div className="absolute -right-8 -top-8 size-[20rem] rounded-full border border-white/10" aria-hidden />
        <div className="absolute -bottom-32 right-24 size-[22rem] rounded-full bg-accent-bright/15 blur-3xl" aria-hidden />
        <SectionDecor variant="navy" />
        <div className="relative grid items-end gap-10 lg:grid-cols-[1.25fr_0.6fr_1fr]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-white/70">{eyebrow}</p>
            <h2 className="mt-4 text-4xl font-normal sm:text-5xl">
              {plain} <span className="text-accent-bright">{accent}</span>
            </h2>
            <p className="mt-5 max-w-xl text-lg text-white/75">{body}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/contact" variant="light">
                Book a demo
              </ButtonLink>
              <Link href="/products" className="inline-flex min-h-12 items-center justify-center gap-3 rounded-full px-5 font-semibold text-white hover:bg-white/10">
                <span className="inline-flex size-9 items-center justify-center rounded-full bg-white text-ink">
                  <Play className="size-3.5 fill-current" aria-hidden />
                </span>
                Tour the products
              </Link>
            </div>
          </div>
          <div className="relative mx-auto aspect-[3/4] w-full max-w-[11rem] overflow-hidden rounded-t-full ring-4 ring-accent-bright/70 sm:max-w-[13rem] lg:max-w-[15rem]">
            <Image src={photos.doctorCoat.src} alt={photos.doctorCoat.alt} fill sizes="(min-width: 1024px) 15rem, 11rem" className="object-cover object-top" />
          </div>
          <ul className="grid gap-3 text-[0.95rem]">
            {[
              ['clipboard', 'Workflow review with your team'],
              ['users', 'Staff training and go-live support'],
              ['wifi', 'Built for unreliable connectivity']
            ].map(([icon, text]) => (
              <li key={text} className="flex items-center gap-3 rounded-2xl bg-white/8 px-4 py-3 backdrop-blur">
                <Icon name={icon as 'clipboard'} className="size-5 text-accent-bright" />
                {text}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

/** FAQ as native details/summary: crawlable text, accessible, no JavaScript needed (audit §11). */
export function Faq({ faqs }: { faqs: { q: string; a: string }[] }) {
  return (
    <div className="divide-y divide-line/80 rounded-[var(--radius-card)] border border-white/80 bg-white/45">
      {faqs.map(f => (
        <details key={f.q} className="group px-6 py-1 sm:px-8 [&_summary::-webkit-details-marker]:hidden">
          <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-4 text-lg font-semibold">
            <h3 className="font-sans text-[1.05rem] font-semibold tracking-normal">{f.q}</h3>
            <span className="relative inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-white" aria-hidden>
              <span className="absolute h-0.5 w-3.5 rounded bg-navy" />
              <span className="absolute h-3.5 w-0.5 rounded bg-navy transition-transform group-open:rotate-90 group-open:opacity-0" />
            </span>
          </summary>
          <p className="pb-6 pr-10 leading-relaxed text-muted">{f.a}</p>
        </details>
      ))}
    </div>
  )
}

export function PageHero({
  eyebrow,
  plain,
  accent,
  lead,
  children,
  photo
}: {
  eyebrow: string
  plain: string
  accent?: string
  lead?: string
  children?: React.ReactNode
  photo?: Photo
}) {
  return (
    <section className={`container-page band band-grid pb-12 pt-12 sm:pb-16 sm:pt-20 ${photo ? 'grid items-center gap-10 lg:grid-cols-[1.4fr_1fr] [&>*]:min-w-0' : ''}`}>
      <SectionDecor variant="page" />
      {!photo ? <DnaHelix className="absolute right-0 top-4 -z-[1] hidden h-[26rem] w-[22rem] opacity-90 lg:block" density={0.7} turns={2.2} /> : null}
      {photo ? (
        <div className="relative order-last mx-auto w-full max-w-md animate-rise [animation-delay:0.15s]">
          <div className="arc inset-x-0 -top-4 bottom-6" aria-hidden />
          <DnaHelix className="absolute -inset-x-10 -inset-y-6 -z-10 h-[calc(100%+3rem)] w-[calc(100%+5rem)] opacity-70" density={0.6} turns={2.4} />
          <div className="relative mx-auto aspect-[4/3] w-[88%] overflow-hidden rounded-t-[10rem] rounded-b-3xl bg-canvas-deep shadow-float lg:aspect-[4/5]">
            <Image src={photo.src} alt={photo.alt} fill priority sizes="(min-width: 1024px) 26rem, 88vw" className="object-cover object-[50%_25%]" />
          </div>
        </div>
      ) : null}
      <div className="max-w-3xl animate-rise">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-5 text-[2.6rem] font-light sm:text-6xl">
          {plain} {accent ? <span className="accent-word">{accent}</span> : null}
        </h1>
        {lead ? <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted sm:text-xl">{lead}</p> : null}
        {children}
      </div>
    </section>
  )
}

/**
 * The people the platform serves: a deliberately mixed care team (stock photos, so no names or quotes).
 * Two columns on phones, four on desktop; every photo shows at every size.
 */
export function PeopleStrip() {
  const people = [
    { photo: photos.doctorOffice, role: 'Doctors' },
    { photo: photos.nurseTeal, role: 'Nurses' },
    { photo: photos.pharmacist, role: 'Pharmacists' },
    { photo: photos.clinicianScrubs, role: 'Clinical officers' },
    { photo: photos.doctorCoat, role: 'Consultants' },
    { photo: photos.nurseNavy, role: 'Ward teams' },
    { photo: photos.careTeam, role: 'Care teams' },
    { photo: photos.supportTeam, role: 'Front desk' }
  ]
  return (
    <ul className="mt-12 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {people.map(({ photo, role }, i) => (
        <li key={role} className={`group relative aspect-[4/5] overflow-hidden rounded-3xl bg-canvas-deep shadow-float ${i % 2 ? 'mt-6 lg:mt-10' : ''}`}>
          <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 1024px) 18rem, 46vw" className="object-cover object-[50%_25%] transition-transform duration-700 group-hover:scale-105" />
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-navy/70 to-transparent" aria-hidden />
          <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-ink backdrop-blur">{role}</span>
        </li>
      ))}
    </ul>
  )
}
