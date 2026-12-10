import type { Metadata } from 'next'
import Link from 'next/link'
import { api } from '@/lib/api'
import { can, getMe } from '@/lib/session'
import { ago, dateTime } from '@/lib/format'
import { Empty, NoAccess, PageHeader, Section, StatusBadge } from '@/components/ui/Page'
import { Pagination, Toolbar } from '@/components/ui/Toolbar'
import { Field, Form, Submit } from '@/components/ui/Form'
import type { Campaign, EmailTemplate, Paged } from '@/lib/types'
import { createCampaign } from './actions'

export const metadata: Metadata = { title: 'Campaigns' }

export default async function CampaignsPage({ searchParams }: PageProps<'/campaigns'>) {
  if (!can(await getMe(), 'campaigns')) return <NoAccess />
  const sp = await searchParams
  const [{ data, meta }, templates] = await Promise.all([
    api<Paged<Campaign>>('/campaigns', { query: { q: sp.q as string, status: sp.status as string, page: sp.page as string } }),
    api<Paged<EmailTemplate>>('/email-templates', { query: { perPage: 100 } })
  ])
  return (
    <>
      <PageHeader title="Campaigns" description="Email updates to contacts who agreed to hear from Access PHS. Every email has an unsubscribe link." />
      <Section title="New campaign" className="mb-6">
        <Form action={createCampaign} className="grid gap-4 p-5 sm:grid-cols-[1fr_1fr_auto] sm:items-end" showSuccess={false}>
          <Field name="name" label="Campaign name (only staff see this)">
            <input className="field" placeholder="e.g. December product update" maxLength={120} required />
          </Field>
          <Field name="template_id" label="Start from">
            <select className="field" defaultValue="">
              <option value="">A blank email</option>
              {templates.data.map(t => (
                <option key={t.id} value={t.id}>
                  Template: {t.name}
                </option>
              ))}
            </select>
          </Field>
          <Submit pendingText="Creating…">Create draft</Submit>
        </Form>
      </Section>
      <Section>
        <Toolbar
          base="/campaigns"
          params={sp}
          placeholder="Search campaigns"
          tabs={[
            ['', 'All'],
            ['draft', 'Drafts'],
            ['scheduled', 'Scheduled'],
            ['sending', 'Sending'],
            ['sent', 'Sent'],
            ['cancelled', 'Cancelled']
          ]}
        />
        {data.length ? (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Campaign</th>
                  <th>Status</th>
                  <th>Recipients</th>
                  <th>Sent</th>
                  <th>When</th>
                </tr>
              </thead>
              <tbody>
                {data.map(c => (
                  <tr key={c.id}>
                    <td>
                      <Link className="font-semibold text-navy hover:underline" href={`/campaigns/${c.id}`}>
                        {c.name}
                      </Link>
                      <span className="block max-w-md truncate text-xs text-muted">{c.subject || 'No subject yet'}</span>
                    </td>
                    <td>
                      <StatusBadge status={c.status} />
                    </td>
                    <td>{c.status === 'draft' ? '—' : c.recipients_count.toLocaleString()}</td>
                    <td>
                      {c.status === 'draft' ? '—' : c.sent_count.toLocaleString()}
                      {c.failed_count ? <span className="block text-xs text-alert">{c.failed_count} failed</span> : null}
                    </td>
                    <td className="whitespace-nowrap text-muted">
                      {c.status === 'scheduled' ? dateTime(c.scheduled_at) : c.finished_at ? dateTime(c.finished_at) : c.started_at ? dateTime(c.started_at) : `Edited ${ago(c.updated_at)}`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty title="No campaigns yet">Create a draft above. Nothing is sent until you choose Send or Schedule.</Empty>
        )}
        <Pagination base="/campaigns" params={sp} meta={meta} />
      </Section>
    </>
  )
}
