import type { Metadata } from 'next'
import { FileText } from 'lucide-react'
import { getResources } from '@/lib/content'
import { PageHero } from '@/components/sections/Blocks'
import { ResourceForm } from '@/components/forms/SmallForms'

export const metadata: Metadata = {
  title: 'Resources: guides and case studies',
  description: 'Free guides and case studies from Access PHS on choosing and deploying EMR, pharmacy and billing systems in African healthcare facilities.',
  alternates: { canonical: '/resources' }
}

export default async function ResourcesPage() {
  const items = await getResources()
  return (
    <>
      <PageHero eyebrow="Resources" plain="Guides for" accent="better decisions." lead="Practical guides and case studies for facility leaders planning a digital rollout." />
      <section className="container-page band band-glow pt-10 sm:pt-12">
        <ul className="grid gap-4 md:grid-cols-2">
          {items.map(r => (
            <li key={r.id} className="glass flex flex-col rounded-[var(--radius-card)] p-7">
              <p className="flex items-center gap-2 text-sm font-semibold text-accent"><FileText className="size-4" aria-hidden />{r.type}</p>
              <h2 className="mt-3 text-2xl font-normal">{r.title}</h2>
              <p className="mt-2 flex-1 leading-relaxed text-muted">{r.summary}</p>
              <div className="mt-6">
                {r.access === 'OPEN' && r.fileUrl ? (
                  <a href={r.fileUrl} className="font-semibold underline">Download</a>
                ) : (
                  <ResourceForm resourceId={r.id} />
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
