import type { Metadata } from 'next'
import Link from 'next/link'
import { api } from '@/lib/api'
import { can, getMe } from '@/lib/session'
import { ago } from '@/lib/format'
import { Empty, NoAccess, PageHeader, Section, StatusBadge } from '@/components/ui/Page'
import { Pagination, Toolbar } from '@/components/ui/Toolbar'
import type { Application, Career, Paged } from '@/lib/types'
import { withBase } from '@/lib/paths'

export const metadata: Metadata = { title: 'Applications' }

const STAGES: [string, string][] = [['', 'All stages'], ['applied', 'Applied'], ['screening', 'Screening'], ['interview', 'Interview'], ['offer', 'Offer'], ['hired', 'Hired']]

export default async function ApplicationsPage({ searchParams }: PageProps<'/applications'>) {
  if (!can(await getMe(), 'hiring')) return <NoAccess />
  const sp = await searchParams
  const status = (sp.status as string) || 'active'
  const [{ data, meta }, { data: careers }] = await Promise.all([
    api<Paged<Application>>('/applications', { query: { q: sp.q as string, stage: sp.stage as string, career: sp.career as string, status, page: sp.page as string } }),
    api<Paged<Career>>('/careers', { query: { perPage: 100 } })
  ])
  return (
    <>
      <PageHeader title="Applications" description="Everyone who applied through the careers page." />
      <Section>
        <Toolbar base="/applications" params={sp} placeholder="Name, email or reference" tabs={STAGES} tabKey="stage" />
        <form className="flex flex-wrap items-end gap-3 border-b border-line px-4 py-3" action={withBase('/applications')}>
          {sp.stage ? <input type="hidden" name="stage" value={sp.stage as string} /> : null}
          {sp.q ? <input type="hidden" name="q" value={sp.q as string} /> : null}
          <div>
            <label className="label" htmlFor="f-career">
              Role
            </label>
            <select id="f-career" name="career" className="field" defaultValue={(sp.career as string) ?? ''}>
              <option value="">All roles</option>
              {careers.map(c => (
                <option key={c.id} value={c.id}>
                  {c.role}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="f-status">
              Show
            </label>
            <select id="f-status" name="status" className="field" defaultValue={status}>
              <option value="active">In progress</option>
              <option value="rejected">Rejected</option>
              <option value="all">Everything</option>
            </select>
          </div>
          <button className="btn btn-secondary">Apply filters</button>
        </form>
        {data.length ? (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Applicant</th>
                  <th>Role</th>
                  <th>Stage</th>
                  <th>Received</th>
                </tr>
              </thead>
              <tbody>
                {data.map(a => (
                  <tr key={a.id}>
                    <td>
                      <Link className="font-semibold text-navy hover:underline" href={`/applications/${a.id}`}>
                        {a.name}
                      </Link>
                      <span className="block text-xs text-muted">
                        {a.reference} · {a.email}
                      </span>
                    </td>
                    <td>{a.career?.role}</td>
                    <td>{a.status === 'rejected' ? <StatusBadge status="rejected" /> : <StatusBadge status={a.stage} />}</td>
                    <td className="whitespace-nowrap text-muted">{ago(a.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty title="No applications match" />
        )}
        <Pagination base="/applications" params={sp} meta={meta} />
      </Section>
    </>
  )
}
