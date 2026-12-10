import type { Metadata } from 'next'
import { api } from '@/lib/api'
import { can, getMe } from '@/lib/session'
import { dateTime } from '@/lib/format'
import { NoAccess, PageHeader, Section, StatusBadge } from '@/components/ui/Page'
import { ActionButton } from '@/components/ui/Action'
import { Field, Form, Submit } from '@/components/ui/Form'
import type { Conversation, One } from '@/lib/types'
import { assignConversation, closeConversation, reply } from '../actions'

export const metadata: Metadata = { title: 'Conversation' }

export default async function ConversationPage({ params }: PageProps<'/conversations/[id]'>) {
  const me = await getMe()
  if (!can(me, 'conversations')) return <NoAccess />
  const { id } = await params
  const { data: c } = await api<One<Conversation>>(`/conversations/${id}`)

  return (
    <>
      <PageHeader
        back={{ href: '/conversations', label: 'Chat inbox' }}
        title={c.name || c.email}
        description={
          <span className="flex flex-wrap items-center gap-2">
            <StatusBadge status={c.status} /> {c.topic} · {c.reference} · {c.email}
          </span>
        }
        actions={
          <>
            {c.assignee?.id !== me.id ? <ActionButton size="md" action={assignConversation.bind(null, c.id, me.id)}>Assign to me</ActionButton> : null}
            {c.status === 'open' ? (
              <ActionButton size="md" action={closeConversation.bind(null, c.id)} confirm={{ title: 'Close this conversation?', body: 'It reopens automatically if the visitor writes again.' }} confirmLabel="Close">
                Close
              </ActionButton>
            ) : null}
          </>
        }
      />
      <Section>
        <ol className="grid gap-4 p-5" aria-label="Messages">
          {c.messages?.map(m => (
            <li key={m.id} className={`flex ${m.sender === 'staff' ? 'justify-end' : ''}`}>
              <div className={`max-w-[85%] rounded-2xl px-4 py-3 ${m.sender === 'staff' ? 'rounded-br-md bg-navy text-white' : 'rounded-bl-md bg-hover'}`}>
                <p className="whitespace-pre-wrap text-sm leading-relaxed">{m.body}</p>
                <p className={`mt-1.5 text-xs ${m.sender === 'staff' ? 'text-white/65' : 'text-muted'}`}>
                  {m.sender === 'staff' ? m.user?.name ?? 'Staff' : c.name || 'Visitor'} · {dateTime(m.created_at)}
                </p>
              </div>
            </li>
          ))}
        </ol>
        <div className="border-t border-line p-5">
          <Form action={reply.bind(null, c.id)} className="grid gap-3" resetOnSuccess>
            <Field name="body" label={`Reply to ${c.email}`} hint="Sent by email from the support address, signed with your name.">
              <textarea className="field" rows={5} required />
            </Field>
            <div>
              <Submit pendingText="Sending…">Send reply</Submit>
            </div>
          </Form>
        </div>
      </Section>
    </>
  )
}
