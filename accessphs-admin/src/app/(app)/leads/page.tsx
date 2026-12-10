import type { Metadata } from 'next'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import { api } from '@/lib/api'
import { can, getMe } from '@/lib/session'
import { ago } from '@/lib/format'
import { Empty, NoAccess, PageHeader, Section, StatusBadge } from '@/components/ui/Page'
import { Pagination, Toolbar, hrefWith } from '@/components/ui/Toolbar'
import type { Lead, Paged } from '@/lib/types'

export const metadata: Metadata = { title: 'Leads' }

export default async function LeadsPage({ searchParams }: PageProps<'/leads'>) {
  const me = await getMe()
  if (!can(me, 'leads')) return <NoAccess />
  const sp = await searchParams
  const { data, meta } = await api<Paged<Lead>>('/leads', { query: { q: sp.q as string, status: sp.status as string, owner: sp.owner as string, page: sp.page as string } })

  return (
    <>
      <PageHeader
        title="Leads"
        description="Enquiries from the website's contact form, plus ones added by hand."
        actions={
          <>
            <Link className={`btn ${sp.owner === 'me' ? 'btn-primary' : 'btn-secondary'}`} href={hrefWith('/leads', sp, { owner: sp.owner === 'me' ? undefined : 'me' })}>
              Mine only
            </Link>
            <Link className="btn btn-primary" href="/leads/new">
              <Plus className="size-4" aria-hidden /> Add lead
            </Link>
          </>
        }
      />
      <Section>
        <Toolbar
          base="/leads"
          params={sp}
          placeholder="Search name, organisation, email, reference"
          tabs={[['', 'All'], ['new', 'New'], ['contacted', 'Contacted'], ['qualified', 'Qualified'], ['adopted', 'Adopted'], ['closed', 'Closed']]}
        />
        {data.length ? (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Organisation</th>
                  <th>Interest</th>
                  <th>Status</th>
                  <th>Owner</th>
                  <th>Received</th>
                </tr>
              </thead>
              <tbody>
                {data.map(l => (
                  <tr key={l.id}>
                    <td>
                      <Link href={`/leads/${l.id}`} className="font-semibold text-navy hover:underline">
                        {l.organisation}
                      </Link>
                      <span className="block text-xs text-muted">
                        {l.name} · {l.reference}
                      </span>
                    </td>
                    <td>{l.interest}</td>
                    <td>
                      <StatusBadge status={l.status} />
                    </td>
                    <td className="text-muted">{l.owner?.name ?? 'Unassigned'}</td>
                    <td className="whitespace-nowrap text-muted">{ago(l.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty title="No leads match">Try another filter or search.</Empty>
        )}
        <Pagination base="/leads" params={sp} meta={meta} />
      </Section>
    </>
  )
}
