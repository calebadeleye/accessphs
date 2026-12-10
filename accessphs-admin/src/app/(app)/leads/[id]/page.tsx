import type { Metadata } from 'next'
import { api } from '@/lib/api'
import { can, getMe } from '@/lib/session'
import { dateTime } from '@/lib/format'
import { Details, NoAccess, PageHeader, Section, StatusBadge } from '@/components/ui/Page'
import { ActionButton } from '@/components/ui/Action'
import { Field, Form, Submit } from '@/components/ui/Form'
import type { Lead, One, Paged, StaffUser } from '@/lib/types'
import { assignLead, assignLeadTo, moveLead, updateLead } from '../actions'

export const metadata: Metadata = { title: 'Lead' }

const NEXT: Record<Lead['status'], Lead['status'][]> = {
  new: ['contacted', 'closed'],
  contacted: ['qualified', 'closed'],
  qualified: ['adopted', 'closed'],
  adopted: [],
  closed: ['contacted']
}
const VERB: Record<string, string> = { contacted: 'Mark contacted', qualified: 'Mark qualified', adopted: 'Mark adopted', closed: 'Close lead' }

export default async function LeadPage({ params }: PageProps<'/leads/[id]'>) {
  const me = await getMe()
  if (!can(me, 'leads')) return <NoAccess />
  const { id } = await params
  const { data: lead } = await api<One<Lead>>(`/leads/${id}`)
  // Only admins can list the team; others can take or release a lead themselves.
  const team = can(me, 'users') ? (await api<Paged<StaffUser>>('/users', { query: { status: 'active', perPage: 100 } })).data.filter(u => u.areas.includes('*') || u.areas.includes('leads')) : null

  return (
    <>
      <PageHeader
        back={{ href: '/leads', label: 'Leads' }}
        title={lead.organisation}
        description={
          <span className="flex flex-wrap items-center gap-2">
            <StatusBadge status={lead.status} /> {lead.reference} · received {dateTime(lead.created_at)}
          </span>
        }
        actions={NEXT[lead.status].map(s => (
          <ActionButton
            key={s}
            size="md"
            variant={s === 'closed' ? 'danger' : 'primary'}
            action={moveLead.bind(null, lead.id, s)}
            confirm={{ title: `${VERB[s]}?`, body: 'Add a note for the team (optional). It is saved on the lead with today’s date.' }}
            confirmLabel={VERB[s]}
            fields={
              <div>
                <label className="label" htmlFor={`note-${s}`}>
                  Note
                </label>
                <textarea id={`note-${s}`} name="note" className="field" rows={3} />
              </div>
            }
          >
            {VERB[s]}
          </ActionButton>
        ))}
      />

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="grid gap-6">
          <Section title="Contact">
            <Details
              items={[
                ['Name', lead.name],
                ['Email', <a key="e" className="text-navy underline" href={`mailto:${lead.email}?subject=${encodeURIComponent(`Your enquiry (${lead.reference})`)}`}>{lead.email}</a>],
                ['Phone', lead.phone ? <a key="p" className="text-navy underline" href={`tel:${lead.phone}`}>{lead.phone}</a> : '—'],
                ['Organisation', lead.organisation],
                ['Facility type', lead.facility_type ?? '—'],
                ['Interested in', lead.interest],
                ['Source', lead.source.replace(/_/g, ' ')]
              ]}
            />
          </Section>
          <Section title="Their message">
            <p className="whitespace-pre-wrap p-5 text-sm leading-relaxed">{lead.message || <span className="text-muted">No message.</span>}</p>
          </Section>
        </div>

        <div className="grid content-start gap-6">
          <Section title="Owner">
            <div className="grid gap-3 p-5">
              <p className="text-sm">{lead.owner ? <strong>{lead.owner.name}</strong> : <span className="text-muted">Nobody yet</span>}</p>
              {team ? (
                <Form action={assignLeadTo.bind(null, lead.id)} className="flex items-end gap-2" showSuccess={false}>
                  <Field name="owner_id" label="Assign to" className="flex-1">
                    <select className="field" defaultValue={lead.owner_id ?? ''}>
                      <option value="">Unassigned</option>
                      {team.map(u => (
                        <option key={u.id} value={u.id}>
                          {u.name}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Submit className="btn btn-secondary">Save</Submit>
                </Form>
              ) : lead.owner_id === me.id ? (
                <ActionButton action={assignLead.bind(null, lead.id, null)}>Release</ActionButton>
              ) : (
                <ActionButton action={assignLead.bind(null, lead.id, me.id)}>Assign to me</ActionButton>
              )}
            </div>
          </Section>
          <Section title="Notes">
            <Form action={updateLead.bind(null, lead.id)} className="grid gap-4 p-5">
              <Field name="notes" label="Internal notes" hint="Only staff see these.">
                <textarea className="field" rows={8} defaultValue={lead.notes ?? ''} />
              </Field>
              <Field name="phone" label="Phone">
                <input className="field" defaultValue={lead.phone ?? ''} />
              </Field>
              <Submit>Save notes</Submit>
            </Form>
          </Section>
        </div>
      </div>
    </>
  )
}
