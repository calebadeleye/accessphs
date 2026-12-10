import type { Metadata } from 'next'
import Link from 'next/link'
import { api } from '@/lib/api'
import { can, getMe } from '@/lib/session'
import { dateTime } from '@/lib/format'
import { Empty, NoAccess, PageHeader, Section } from '@/components/ui/Page'
import { Pagination, Toolbar } from '@/components/ui/Toolbar'
import type { AuditEntry, Paged } from '@/lib/types'

export const metadata: Metadata = { title: 'Audit log' }

/** Where a subject lives in the back office, so entries link to it. */
const LINKS: Record<string, (id: string) => string> = {
  Lead: id => `/leads/${id}`,
  Conversation: id => `/conversations/${id}`,
  Invoice: id => `/invoices/${id}`,
  Client: id => `/clients/${id}`,
  Application: id => `/applications/${id}`,
  Career: id => `/careers/${id}`,
  Product: id => `/products/${id}`,
  NewsArticle: id => `/news/${id}`,
  Resource: id => `/resources/${id}`
}

const AREAS: [string, string][] = [['', 'All'], ['Invoice', 'Billing'], ['Lead', 'Leads'], ['Application', 'Hiring'], ['User', 'Team'], ['auth', 'Sign-ins']]

export default async function AuditPage({ searchParams }: PageProps<'/audit'>) {
  if (!can(await getMe(), 'audit')) return <NoAccess />
  const sp = await searchParams
  const { data, meta } = await api<Paged<AuditEntry>>('/audit-logs', { query: { action: (sp.q as string) || (sp.action as string), page: sp.page as string, perPage: 50 } })
  return (
    <>
      <PageHeader title="Audit log" description="Every change made in the back office and by payment webhooks. Entries cannot be edited or deleted." />
      <Section>
        <Toolbar base="/audit" params={sp} placeholder="Action starts with… e.g. Invoice.void" tabs={AREAS} tabKey="action" />
        {data.length ? (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>When</th>
                  <th>Who</th>
                  <th>Action</th>
                  <th>Subject</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {data.map(e => {
                  const type = e.subject_type?.split('\\').pop() ?? null
                  const href = type && e.subject_id && LINKS[type] ? LINKS[type](e.subject_id) : null
                  return (
                    <tr key={e.id}>
                      <td className="whitespace-nowrap text-muted">{dateTime(e.created_at)}</td>
                      <td>
                        {e.user ? e.user.name : <span className="text-muted">System</span>}
                        {e.ip ? <span className="block text-xs text-muted">{e.ip}</span> : null}
                      </td>
                      <td className="font-mono text-xs">{e.action}</td>
                      <td className="whitespace-nowrap">
                        {type ? (
                          href ? (
                            <Link className="text-navy underline" href={href}>
                              {type} {e.subject_id?.slice(-6)}
                            </Link>
                          ) : (
                            `${type} ${e.subject_id ?? ''}`
                          )
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="max-w-80 break-words font-mono text-xs text-muted">{e.context ? JSON.stringify(e.context) : ''}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty title="No entries" />
        )}
        <Pagination base="/audit" params={sp} meta={meta} />
      </Section>
    </>
  )
}
