import type { Metadata } from 'next'
import { Download } from 'lucide-react'
import { api } from '@/lib/api'
import { can, getMe } from '@/lib/session'
import { dateTime, titleCase } from '@/lib/format'
import { Details, NoAccess, PageHeader, Section, StatusBadge } from '@/components/ui/Page'
import { ActionButton } from '@/components/ui/Action'
import type { Application, One } from '@/lib/types'
import { advanceStage, rejectApplication, scheduleInterview } from '../actions'
import { withBase } from '@/lib/paths'

export const metadata: Metadata = { title: 'Application' }

const STAGES: Application['stage'][] = ['applied', 'screening', 'interview', 'offer', 'hired']

function Notify() {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input type="checkbox" name="notify" defaultChecked className="size-4 accent-navy" /> Email the applicant
    </label>
  )
}

export default async function ApplicationPage({ params }: PageProps<'/applications/[id]'>) {
  if (!can(await getMe(), 'hiring')) return <NoAccess />
  const { id } = await params
  const { data: a } = await api<One<Application>>(`/applications/${id}`)
  const idx = STAGES.indexOf(a.stage)
  const next = STAGES[idx + 1]
  const active = a.status === 'active'

  return (
    <>
      <PageHeader
        back={{ href: '/applications', label: 'Applications' }}
        title={a.name}
        description={
          <span className="flex flex-wrap items-center gap-2">
            {active ? <StatusBadge status={a.stage} /> : <StatusBadge status="rejected" />} {a.career?.role} · {a.reference}
          </span>
        }
        actions={
          active ? (
            <>
              {next && next !== 'interview' ? (
                <ActionButton size="md" variant="primary" action={advanceStage.bind(null, a.id, next)} confirm={{ title: `Move to ${titleCase(next)}?` }} confirmLabel={`Move to ${titleCase(next)}`}>
                  Move to {titleCase(next)}
                </ActionButton>
              ) : null}
              {a.stage !== 'hired' && a.stage !== 'offer' ? (
                <ActionButton
                  size="md"
                  variant={next === 'interview' ? 'primary' : 'secondary'}
                  action={scheduleInterview.bind(null, a.id)}
                  confirm={{ title: a.interview_at ? 'Reschedule interview' : 'Schedule interview', body: 'Times are West Africa Time (Lagos).' }}
                  confirmLabel="Schedule"
                  fields={
                    <div className="grid gap-3">
                      <div>
                        <label className="label" htmlFor="interview_at">
                          Date and time
                        </label>
                        <input id="interview_at" name="interview_at" type="datetime-local" className="field" required />
                      </div>
                      <div>
                        <label className="label" htmlFor="details">
                          Details for the applicant
                        </label>
                        <textarea id="details" name="details" className="field" rows={3} placeholder="Location or video link, who they will meet" />
                      </div>
                      <Notify />
                    </div>
                  }
                >
                  {a.interview_at ? 'Reschedule interview' : 'Schedule interview'}
                </ActionButton>
              ) : null}
              {a.stage !== 'hired' ? (
                <ActionButton
                  size="md"
                  variant="danger"
                  action={rejectApplication.bind(null, a.id)}
                  confirm={{ title: `Reject ${a.name}?`, body: 'The reason is kept in the notes for the team; the email to the applicant is a polite standard message.' }}
                  confirmLabel="Reject"
                  fields={
                    <div className="grid gap-3">
                      <div>
                        <label className="label" htmlFor="reason">
                          Reason (internal)
                        </label>
                        <textarea id="reason" name="reason" className="field" rows={3} />
                      </div>
                      <Notify />
                    </div>
                  }
                >
                  Reject
                </ActionButton>
              ) : null}
            </>
          ) : null
        }
      />
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="grid gap-6">
          <Section
            title="Applicant"
            actions={
              <a className="btn btn-secondary btn-sm" href={withBase(`/applications/${a.id}/cv`)}>
                <Download className="size-4" aria-hidden /> CV
              </a>
            }
          >
            <Details
              items={[
                ['Email', <a key="e" className="text-navy underline" href={`mailto:${a.email}`}>{a.email}</a>],
                ['Phone', a.phone ? <a key="p" className="text-navy underline" href={`tel:${a.phone}`}>{a.phone}</a> : '—'],
                ['LinkedIn', a.linkedin ? <a key="l" className="text-navy underline" href={a.linkedin} target="_blank" rel="noreferrer">{a.linkedin.replace(/^https?:\/\/(www\.)?/, '')}</a> : '—'],
                ['CV file', a.cv_original_name],
                ['Received', dateTime(a.created_at)],
                ['Interview', a.interview_at ? dateTime(a.interview_at) : '—']
              ]}
            />
          </Section>
          <Section title="Cover letter">
            <p className="whitespace-pre-wrap p-5 text-sm leading-relaxed">{a.cover_letter || <span className="text-muted">None provided.</span>}</p>
          </Section>
        </div>
        <div className="grid content-start gap-6">
          <Section title="Pipeline">
            <ol className="grid gap-2 p-5">
              {STAGES.map((s, i) => (
                <li key={s} className={`flex items-center gap-3 text-sm ${i <= idx ? 'font-semibold text-ink' : 'text-muted'}`}>
                  <span className={`grid size-6 place-items-center rounded-full text-xs ${i < idx ? 'bg-navy text-white' : i === idx ? 'bg-gold text-navy' : 'bg-hover'}`}>{i + 1}</span>
                  {titleCase(s)}
                </li>
              ))}
            </ol>
          </Section>
          {a.notes ? (
            <Section title="Notes">
              <p className="whitespace-pre-wrap p-5 text-sm">{a.notes.trim()}</p>
            </Section>
          ) : null}
        </div>
      </div>
    </>
  )
}
