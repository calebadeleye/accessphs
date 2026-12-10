import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { api, ApiError } from '@/lib/api'
import { can, getMe } from '@/lib/session'
import { dateTime } from '@/lib/format'
import { Badge, Empty, NoAccess, PageHeader, Section, StatusBadge } from '@/components/ui/Page'
import { Pagination, Toolbar } from '@/components/ui/Toolbar'
import { Field, Form, Submit } from '@/components/ui/Form'
import { ActionButton } from '@/components/ui/Action'
import type { Campaign, CampaignRecipient, ContactList, ContactStats, One, Paged } from '@/lib/types'
import { AudiencePicker } from '../AudiencePicker'
import { cancelCampaign, deleteCampaign, duplicateCampaign, saveCampaign, scheduleCampaign, sendNow, sendTest } from '../actions'

export const metadata: Metadata = { title: 'Campaign' }

async function load(id: string) {
  try {
    return (await api<One<Campaign>>(`/campaigns/${id}`)).data
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) notFound()
    throw e
  }
}

export default async function CampaignPage({ params, searchParams }: PageProps<'/campaigns/[id]'>) {
  if (!can(await getMe(), 'campaigns')) return <NoAccess />
  const { id } = await params
  const sp = await searchParams
  const c = await load(id)
  return c.status === 'draft' ? <Editor c={c} /> : <Report c={c} sp={sp} />
}

async function Editor({ c }: { c: Campaign }) {
  const [lists, stats, preview] = await Promise.all([
    api<{ data: ContactList[] }>('/contact-lists', { query: { all: 1 } }),
    api<One<ContactStats>>('/contacts/stats'),
    api<One<{ subject: string; html: string }>>(`/campaigns/${c.id}/preview`)
  ])
  const audience = { all: false, lists: [], tags: [], sources: [], ...(c.audience ?? {}) }
  return (
    <>
      <PageHeader
        back={{ href: '/campaigns', label: 'Campaigns' }}
        title={c.name}
        description={<>Draft{c.author ? ` by ${c.author.name}` : ''}. Nothing is sent until you choose Send now or Schedule.</>}
        actions={
          <>
            <ActionButton action={duplicateCampaign.bind(null, c.id)} size="md">
              Duplicate
            </ActionButton>
            <ActionButton action={deleteCampaign.bind(null, c.id)} size="md" variant="danger" confirm={{ title: 'Delete this draft?', body: 'This cannot be undone.' }} confirmLabel="Delete draft">
              Delete
            </ActionButton>
          </>
        }
      />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,28rem)]">
        <Form action={saveCampaign.bind(null, c.id)} className="grid content-start gap-6">
          <Section title="1. Email">
            <div className="grid gap-5 p-5">
              <Field name="name" label="Campaign name (only staff see this)">
                <input className="field" defaultValue={c.name} maxLength={120} required />
              </Field>
              <Field name="subject" label="Subject line" hint="Merge tags work here too, e.g. “{{first_name|Hello}}, see what’s new”.">
                <input className="field" defaultValue={c.subject ?? ''} maxLength={150} />
              </Field>
              <Field name="preheader" label="Preview text" hint="Shown after the subject in most inboxes. Optional.">
                <input className="field" defaultValue={c.preheader ?? ''} maxLength={150} />
              </Field>
              <Field name="body" label="Message" hint="Markdown: ## Heading, **bold**, [link text](https://…), - bullet, ![image description](https://…image.jpg). Personalise with {{first_name}}, {{name}}, {{organisation}}; add a fallback with {{first_name|there}}.">
                <textarea className="field min-h-80 font-mono text-sm" defaultValue={c.body ?? ''} maxLength={50000} />
              </Field>
            </div>
          </Section>
          <Section title="2. Audience">
            <div className="p-5">
              <AudiencePicker initial={audience} lists={lists.data} tags={stats.data.tags} />
            </div>
          </Section>
          <div className="flex flex-wrap items-center gap-3">
            <Submit pendingText="Saving…">Save draft</Submit>
            <span className="text-sm text-muted">Save to update the preview. Sending uses the last saved version.</span>
          </div>
        </Form>
        <div className="grid content-start gap-6">
          <Section title="Preview">
            <div className="border-b border-line px-5 py-3 text-sm">
              <span className="text-muted">Subject: </span>
              <strong>{preview.data.subject || '—'}</strong>
              <p className="mt-1 text-xs text-muted">Shown with a sample contact, Amaka Obi of Lifeline Hospital.</p>
            </div>
            {/* sandbox: the preview runs no scripts and can't navigate the back office. */}
            <iframe title="Email preview" srcDoc={preview.data.html} sandbox="" className="h-[36rem] w-full rounded-b-2xl bg-canvas" />
          </Section>
          <Section title="3. Test and send">
            <div className="grid gap-5 p-5">
              <Form action={sendTest.bind(null, c.id)} className="grid gap-3">
                <Field name="emails" label="Send a test to" hint="Up to 5 addresses, separated by commas. The subject starts with [Test].">
                  <input className="field" placeholder="you@accessphs.com" required />
                </Field>
                <div>
                  <Submit className="btn btn-secondary btn-sm" pendingText="Sending…">
                    Send test
                  </Submit>
                </div>
              </Form>
              <div className="flex flex-wrap gap-2 border-t border-line pt-5">
                <ActionButton
                  action={sendNow.bind(null, c.id)}
                  variant="primary"
                  size="md"
                  confirm={{ title: 'Send this campaign now?', body: 'It goes to every subscribed contact in the saved audience. This can be stopped while sending, but emails already sent can’t be recalled.' }}
                  confirmLabel="Send now"
                >
                  Send now
                </ActionButton>
                <ActionButton
                  action={scheduleCampaign.bind(null, c.id)}
                  size="md"
                  confirm={{ title: 'Schedule this campaign', body: 'Times are West Africa Time (Lagos). You can unschedule it until it starts.' }}
                  confirmLabel="Schedule"
                  fields={
                    <div>
                      <label className="label" htmlFor="scheduled_at">
                        Send at
                      </label>
                      <input id="scheduled_at" name="scheduled_at" type="datetime-local" className="field" required />
                    </div>
                  }
                >
                  Schedule…
                </ActionButton>
              </div>
            </div>
          </Section>
        </div>
      </div>
    </>
  )
}

async function Report({ c, sp }: { c: Campaign; sp: Record<string, string | string[] | undefined> }) {
  const base = `/campaigns/${c.id}`
  const { data, meta } = await api<Paged<CampaignRecipient>>(`/campaigns/${c.id}/recipients`, { query: { q: sp.q as string, status: sp.status as string, page: sp.page as string } })
  const p = c.progress ?? { pending: 0, sent: 0, failed: 0, skipped: 0 }
  const total = Math.max(1, p.pending + p.sent + p.failed + p.skipped)
  const done = c.status === 'sent' || c.status === 'cancelled'
  return (
    <>
      <PageHeader
        back={{ href: '/campaigns', label: 'Campaigns' }}
        title={c.name}
        description={
          <>
            <StatusBadge status={c.status} />{' '}
            {c.status === 'scheduled' ? `Sends ${dateTime(c.scheduled_at)}` : c.finished_at ? `Finished ${dateTime(c.finished_at)}` : c.started_at ? `Started ${dateTime(c.started_at)}` : ''}
          </>
        }
        actions={
          <>
            {!done ? (
              <ActionButton
                action={cancelCampaign.bind(null, c.id)}
                size="md"
                variant={c.status === 'sending' ? 'danger' : 'secondary'}
                confirm={
                  c.status === 'sending'
                    ? { title: 'Stop sending?', body: 'Emails not sent yet are skipped. This can’t be resumed; duplicate the campaign to send again.' }
                    : { title: 'Unschedule this campaign?', body: 'It goes back to being a draft you can edit.' }
                }
                confirmLabel={c.status === 'sending' ? 'Stop sending' : 'Unschedule'}
              >
                {c.status === 'sending' ? 'Stop sending' : 'Unschedule'}
              </ActionButton>
            ) : null}
            <ActionButton action={duplicateCampaign.bind(null, c.id)} size="md">
              Duplicate
            </ActionButton>
          </>
        }
      />
      <div className="mb-6 grid gap-4 sm:grid-cols-4">
        {(
          [
            ['Recipients', c.recipients_count, ''],
            ['Sent', p.sent, 'text-ok'],
            ['Waiting', p.pending, ''],
            ['Failed or skipped', p.failed + p.skipped, p.failed ? 'text-alert' : '']
          ] as const
        ).map(([label, n, cls]) => (
          <div key={label} className="card p-4">
            <p className="text-sm text-muted">{label}</p>
            <p className={`mt-1 text-2xl font-bold ${cls}`}>{n.toLocaleString()}</p>
          </div>
        ))}
      </div>
      {c.status === 'sending' ? (
        <div className="mb-6 h-2 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={Math.round(((total - p.pending) / total) * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Sending progress">
          <div className="h-full bg-navy" style={{ width: `${((total - p.pending) / total) * 100}%` }} />
        </div>
      ) : null}
      <Section title={`Subject: ${c.subject ?? ''}`}>
        <Toolbar
          base={base}
          params={sp}
          placeholder="Find an email address"
          tabs={[
            ['', 'All'],
            ['sent', 'Sent'],
            ['pending', 'Waiting'],
            ['failed', 'Failed'],
            ['skipped', 'Skipped']
          ]}
        />
        {data.length ? (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Status</th>
                  <th>Sent</th>
                </tr>
              </thead>
              <tbody>
                {data.map(r => (
                  <tr key={r.id}>
                    <td>{r.email}</td>
                    <td>
                      <StatusBadge status={r.status === 'pending' ? 'pending' : r.status} label={r.status === 'pending' ? 'waiting' : undefined} />
                      {r.error ? <span className="block text-xs text-muted">{r.error}</span> : null}
                    </td>
                    <td className="whitespace-nowrap text-muted">{r.sent_at ? dateTime(r.sent_at) : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty title={c.status === 'scheduled' ? 'Recipients are chosen when sending starts' : 'No recipients here'}>
            {c.status === 'scheduled' ? <Badge tone="info">{c.recipients_count.toLocaleString()} match right now</Badge> : null}
          </Empty>
        )}
        <Pagination base={base} params={sp} meta={meta} />
      </Section>
    </>
  )
}
