import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight, MapPin } from 'lucide-react'
import { getCareers } from '@/lib/content'
import { site } from '@/lib/site'
import { PageHero } from '@/components/sections/Blocks'
import { JsonLd, breadcrumbLd } from '@/components/JsonLd'
import { SectionDecor } from '@/components/decor/SectionDecor'
import { photos } from '@/content/photos'

export const metadata: Metadata = {
  title: 'Careers at Access PHS',
  description: 'Join Access Providence Healthcare Systems (Access PHS) and build clinical software used in real hospitals across Nigeria and Africa. See open roles in Lagos and Abuja.',
  alternates: { canonical: '/careers' }
}

export default async function CareersPage() {
  const jobs = await getCareers()
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Careers', path: '/careers' }])} />
      <PageHero
        photo={photos.careTeam}
        eyebrow="Careers"
        plain="Build software that"
        accent="hospitals rely on."
        lead="We’re a small team shipping clinical software used in real hospitals. Apply directly: no recruiters in the loop, and a reply to every applicant."
      />
      <section className="container-page band band-glow pt-10 sm:pt-12" aria-label="Open roles">
        <SectionDecor variant="care" />
        {jobs.length === 0 ? (
          <p className="glass rounded-[var(--radius-card)] p-8 text-lg text-muted">
            No open roles right now. Send your CV to <a className="font-semibold text-ink underline" href={`mailto:${site.email}`}>{site.email}</a> and we’ll keep you in mind.
          </p>
        ) : (
          <ul className="grid gap-4">
            {jobs.map(j => (
              <li key={j.id}>
                <article className="glass group relative grid gap-4 rounded-[var(--radius-card)] p-6 transition-shadow hover:shadow-[var(--shadow-float)] sm:grid-cols-[1fr_auto] sm:items-center sm:p-8">
                  <div>
                    <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
                      <span className="font-semibold text-accent">{j.department}</span>
                      <span className="flex items-center gap-1.5"><MapPin className="size-4" aria-hidden />{j.location}</span>
                      <span>{j.type}</span>
                    </p>
                    <h2 className="mt-2 text-2xl font-normal">
                      <Link href={`/careers/${j.id}`} className="after:absolute after:inset-0 after:rounded-[var(--radius-card)]">{j.role}</Link>
                    </h2>
                    <p className="mt-2 max-w-2xl text-muted">{j.description}</p>
                  </div>
                  <span className="inline-flex size-12 items-center justify-center rounded-full bg-navy text-white transition-transform group-hover:rotate-45" aria-hidden>
                    <ArrowUpRight className="size-5" />
                  </span>
                </article>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}
