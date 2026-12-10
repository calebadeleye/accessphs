import type { Metadata } from 'next'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import { api } from '@/lib/api'
import { can, getMe } from '@/lib/session'
import { date } from '@/lib/format'
import { Badge, Empty, NoAccess, PageHeader, Section, StatusBadge } from '@/components/ui/Page'
import { Pagination, Toolbar } from '@/components/ui/Toolbar'
import type { Paged, Resource } from '@/lib/types'

export const metadata: Metadata = { title: 'Resources' }

export default async function ResourcesPage({ searchParams }: PageProps<'/resources'>) {
  if (!can(await getMe(), 'content')) return <NoAccess />
  const sp = await searchParams
  const { data, meta } = await api<Paged<Resource>>('/resources', { query: { q: sp.q as string, page: sp.page as string } })
  return (
    <>
      <PageHeader
        title="Resources"
        description="Brochures and guides on the website. Gated downloads become leads."
        actions={
          <Link className="btn btn-primary" href="/resources/new">
            <Plus className="size-4" aria-hidden /> New resource
          </Link>
        }
      />
      <Section>
        <Toolbar base="/resources" params={sp} placeholder="Search resources" />
        {data.length ? (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Resource</th>
                  <th>Access</th>
                  <th>Requests</th>
                  <th>On site</th>
                  <th>Updated</th>
                </tr>
              </thead>
              <tbody>
                {data.map(r => (
                  <tr key={r.id}>
                    <td>
                      <Link className="font-semibold text-navy hover:underline" href={`/resources/${r.id}`}>
                        {r.title}
                      </Link>
                      <span className="block text-xs text-muted">{r.type}</span>
                    </td>
                    <td>
                      <Badge tone={r.access === 'GATED' ? 'gold' : 'neutral'}>{r.access.toLowerCase()}</Badge>
                    </td>
                    <td>{r.download_requests_count ?? 0}</td>
                    <td>{r.published ? <StatusBadge status="published" label="Visible" /> : <StatusBadge status="draft" label="Hidden" />}</td>
                    <td className="whitespace-nowrap text-muted">{date(r.updated_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty title="No resources" />
        )}
        <Pagination base="/resources" params={sp} meta={meta} />
      </Section>
    </>
  )
}
