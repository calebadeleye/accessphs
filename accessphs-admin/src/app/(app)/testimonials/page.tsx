import type { Metadata } from 'next'
import { api } from '@/lib/api'
import { can, getMe } from '@/lib/session'
import { ago } from '@/lib/format'
import { Badge, Empty, NoAccess, PageHeader, Section, StatusBadge } from '@/components/ui/Page'
import { Pagination, Toolbar } from '@/components/ui/Toolbar'
import { ActionButton } from '@/components/ui/Action'
import type { Paged, Testimonial } from '@/lib/types'
import { approve, reject } from './actions'

export const metadata: Metadata = { title: 'Testimonials' }

export default async function TestimonialsPage({ searchParams }: PageProps<'/testimonials'>) {
  if (!can(await getMe(), 'content')) return <NoAccess />
  const sp = await searchParams
  const { data, meta } = await api<Paged<Testimonial>>('/testimonials', { query: { q: sp.q as string, status: (sp.status as string) ?? 'pending', page: sp.page as string } })

  return (
    <>
      <PageHeader title="Testimonials" description="Nothing visitors submit appears on the website until it is approved here." />
      <Section>
        <Toolbar base="/testimonials" params={sp} defaultTab="pending" tabs={[['pending', 'To review'], ['approved', 'Published'], ['rejected', 'Rejected'], ['all', 'All']]} />
        {data.length ? (
          <ul>
            {data.map(t => (
              <li key={t.id} className="grid gap-3 border-b border-line p-5 last:border-0 md:grid-cols-[1fr_auto]">
                <div className="min-w-0">
                  <blockquote className="text-[0.95rem] leading-relaxed">“{t.quote}”</blockquote>
                  <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted">
                    <strong className="text-ink">{t.name}</strong>
                    {[t.role, t.organisation].filter(Boolean).join(', ')}
                    <Badge>{t.audience === 'PATIENT' ? 'Patient' : 'Healthcare'}</Badge>
                    <StatusBadge status={t.status} />
                    <span>{ago(t.created_at)}</span>
                    {t.email ? <span>· {t.email}</span> : null}
                  </p>
                  {t.rejection_reason ? <p className="mt-1 text-xs text-alert">Reason: {t.rejection_reason}</p> : null}
                </div>
                <div className="flex items-start gap-2">
                  {t.status !== 'approved' ? (
                    <ActionButton
                      variant="primary"
                      action={approve.bind(null, t.id)}
                      confirm={{ title: 'Publish this testimonial?', body: 'You can correct typos first. It appears on the website within seconds.' }}
                      confirmLabel="Approve and publish"
                      fields={
                        <>
                          <div>
                            <label className="label" htmlFor={`q-${t.id}`}>Quote</label>
                            <textarea id={`q-${t.id}`} name="quote" className="field" rows={5} defaultValue={t.quote} />
                          </div>
                          <div className="grid gap-3 sm:grid-cols-3">
                            <div>
                              <label className="label" htmlFor={`n-${t.id}`}>Name</label>
                              <input id={`n-${t.id}`} name="name" className="field" defaultValue={t.name} />
                            </div>
                            <div>
                              <label className="label" htmlFor={`r-${t.id}`}>Role</label>
                              <input id={`r-${t.id}`} name="role" className="field" defaultValue={t.role ?? ''} />
                            </div>
                            <div>
                              <label className="label" htmlFor={`o-${t.id}`}>Organisation</label>
                              <input id={`o-${t.id}`} name="organisation" className="field" defaultValue={t.organisation ?? ''} />
                            </div>
                          </div>
                        </>
                      }
                    >
                      Approve
                    </ActionButton>
                  ) : null}
                  {t.status !== 'rejected' ? (
                    <ActionButton
                      variant="danger"
                      action={reject.bind(null, t.id)}
                      confirm={{ title: t.status === 'approved' ? 'Remove from the website?' : 'Reject this testimonial?' }}
                      confirmLabel={t.status === 'approved' ? 'Remove' : 'Reject'}
                      fields={
                        <div>
                          <label className="label" htmlFor={`why-${t.id}`}>Reason (internal)</label>
                          <input id={`why-${t.id}`} name="reason" className="field" placeholder="e.g. Couldn't verify, spam" />
                        </div>
                      }
                    >
                      {t.status === 'approved' ? 'Unpublish' : 'Reject'}
                    </ActionButton>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <Empty title="Nothing to review">New submissions from the website appear here.</Empty>
        )}
        <Pagination base="/testimonials" params={sp} meta={meta} />
      </Section>
    </>
  )
}
