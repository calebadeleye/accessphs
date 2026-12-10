import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, Check, MapPin } from 'lucide-react'
import { getCareer, getCareers } from '@/lib/content'
import { metaText, site } from '@/lib/site'
import { JobApplyForm } from '@/components/forms/SmallForms'
import { JsonLd, breadcrumbLd } from '@/components/JsonLd'

export async function generateStaticParams() {
  return (await getCareers()).map(c => ({ slug: c.id }))
}

export async function generateMetadata({ params }: PageProps<'/careers/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const job = await getCareer(slug)
  if (!job) return {}
  return {
    title: `${job.role}, ${job.location.replace(/\s*\(.*\)\s*$/, '')}`,
    description: metaText(job.description),
    alternates: { canonical: `/careers/${slug}` }
  }
}

export default async function JobPage({ params }: PageProps<'/careers/[slug]'>) {
  const { slug } = await params
  const job = await getCareer(slug)
  if (!job) notFound()
  const [city] = job.location.split(',')
  return (
    <>
      <JsonLd
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'JobPosting',
            title: job.role,
            description: `<p>${job.description}</p><ul>${job.requirements.map(r => `<li>${r}</li>`).join('')}</ul>`,
            employmentType: job.type.toUpperCase().replace('-', '_'),
            hiringOrganization: { '@type': 'Organization', name: site.legalName, sameAs: site.url },
            jobLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: city.trim(), addressCountry: 'NG' } },
            directApply: true
          },
          breadcrumbLd([
            { name: 'Home', path: '/' },
            { name: 'Careers', path: '/careers' },
            { name: job.role, path: `/careers/${slug}` }
          ])
        ]}
      />
      <section className="container-page band band-grid pb-14 pt-10 sm:pt-16">
        <Link href="/careers" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-muted hover:text-ink">
          <ArrowLeft className="size-4" aria-hidden /> All roles
        </Link>
        <div className="mt-6 grid gap-12 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
              <span className="font-semibold text-accent">{job.department}</span>
              <span className="flex items-center gap-1.5"><MapPin className="size-4" aria-hidden />{job.location}</span>
              <span>{job.type}</span>
            </p>
            <h1 className="mt-3 text-4xl font-light sm:text-5xl">{job.role}</h1>
            <p className="mt-5 text-lg leading-relaxed text-muted">{job.description}</p>
            <h2 className="mt-10 font-sans text-sm font-normal uppercase tracking-[0.14em] text-muted">What you’ll bring</h2>
            <ul className="mt-4 space-y-3">
              {job.requirements.map(r => (
                <li key={r} className="flex items-center gap-3 font-medium">
                  <span className="inline-flex size-6 items-center justify-center rounded-full bg-accent-wash text-accent-strong"><Check className="size-3.5" aria-hidden /></span>
                  {r}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="mb-5 text-2xl font-normal">Apply for this role</h2>
            <JobApplyForm jobId={job.id} role={job.role} />
          </div>
        </div>
      </section>
    </>
  )
}
