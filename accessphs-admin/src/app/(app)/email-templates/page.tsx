import type { Metadata } from 'next'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import { api } from '@/lib/api'
import { can, getMe } from '@/lib/session'
import { ago } from '@/lib/format'
import { Empty, NoAccess, PageHeader, Section } from '@/components/ui/Page'
import { Pagination, Toolbar } from '@/components/ui/Toolbar'
import type { EmailTemplate, Paged } from '@/lib/types'

export const metadata: Metadata = { title: 'Email templates' }

export default async function TemplatesPage({ searchParams }: PageProps<'/email-templates'>) {
  if (!can(await getMe(), 'campaigns')) return <NoAccess />
  const sp = await searchParams
  const { data, meta } = await api<Paged<EmailTemplate>>('/email-templates', { query: { q: sp.q as string, page: sp.page as string } })
  return (
    <>
      <PageHeader
        title="Email templates"
        description="Reusable starting points for campaigns: a newsletter layout, an event invitation, a product launch."
        actions={
          <Link className="btn btn-primary" href="/email-templates/new">
            <Plus className="size-4" aria-hidden /> New template
          </Link>
        }
      />
      <Section>
        <Toolbar base="/email-templates" params={sp} placeholder="Search templates" />
        {data.length ? (
          <ul className="divide-y divide-line">
            {data.map(t => (
              <li key={t.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5">
                <div className="min-w-0">
                  <Link className="font-semibold text-navy hover:underline" href={`/email-templates/${t.id}`}>
                    {t.name}
                  </Link>
                  <span className="block truncate text-sm text-muted">{t.subject}</span>
                </div>
                <span className="text-sm text-muted">Edited {ago(t.updated_at)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <Empty title="No templates yet" />
        )}
        <Pagination base="/email-templates" params={sp} meta={meta} />
      </Section>
    </>
  )
}
