import type { Metadata } from 'next'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import { api } from '@/lib/api'
import { can, getMe } from '@/lib/session'
import { date } from '@/lib/format'
import { Empty, NoAccess, PageHeader, Section, StatusBadge } from '@/components/ui/Page'
import { Pagination, Toolbar } from '@/components/ui/Toolbar'
import type { Career, Paged } from '@/lib/types'

export const metadata: Metadata = { title: 'Careers' }

export default async function CareersPage({ searchParams }: PageProps<'/careers'>) {
  if (!can(await getMe(), 'hiring')) return <NoAccess />
  const sp = await searchParams
  const { data, meta } = await api<Paged<Career>>('/careers', { query: { q: sp.q as string, status: sp.status as string, page: sp.page as string } })
  return (
    <>
      <PageHeader
        title="Careers"
        description="Open roles on the website."
        actions={
          <Link className="btn btn-primary" href="/careers/new">
            <Plus className="size-4" aria-hidden /> Post a role
          </Link>
        }
      />
      <Section>
        <Toolbar base="/careers" params={sp} placeholder="Search roles" tabs={[['', 'All'], ['OPEN', 'Open'], ['CLOSED', 'Closed']]} />
        {data.length ? (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Applications</th>
                  <th>Closes</th>
                </tr>
              </thead>
              <tbody>
                {data.map(c => (
                  <tr key={c.id}>
                    <td>
                      <Link className="font-semibold text-navy hover:underline" href={`/careers/${c.id}`}>
                        {c.role}
                      </Link>
                      <span className="block text-xs text-muted">
                        {c.department} · {c.location} · {c.type}
                      </span>
                    </td>
                    <td>
                      <StatusBadge status={c.status === 'OPEN' ? 'open' : 'closed'} />
                    </td>
                    <td>
                      <Link className="text-navy underline" href={`/applications?career=${c.id}`}>
                        {c.applications_count ?? 0}
                        {c.max_applications ? ` / ${c.max_applications}` : ''}
                      </Link>
                    </td>
                    <td className="whitespace-nowrap text-muted">{c.closes_at ? date(c.closes_at) : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty title="No roles" />
        )}
        <Pagination base="/careers" params={sp} meta={meta} />
      </Section>
    </>
  )
}
