import type { Metadata } from 'next'
import Link from 'next/link'
import { api } from '@/lib/api'
import { can, getMe } from '@/lib/session'
import { ago } from '@/lib/format'
import { Empty, NoAccess, PageHeader, Section, StatusBadge } from '@/components/ui/Page'
import { Pagination, Toolbar } from '@/components/ui/Toolbar'
import type { Conversation, Paged } from '@/lib/types'

export const metadata: Metadata = { title: 'Chat inbox' }

export default async function ConversationsPage({ searchParams }: PageProps<'/conversations'>) {
  if (!can(await getMe(), 'conversations')) return <NoAccess />
  const sp = await searchParams
  const { data, meta } = await api<Paged<Conversation>>('/conversations', { query: { q: sp.q as string, status: (sp.status as string) ?? 'open', page: sp.page as string } })
  return (
    <>
      <PageHeader title="Chat inbox" description="Messages from the website chat. Your replies are emailed to the visitor." />
      <Section>
        <Toolbar base="/conversations" params={sp} defaultTab="open" placeholder="Search email, name, reference" tabs={[['open', 'Open'], ['closed', 'Closed'], ['all', 'All']]} />
        {data.length ? (
          <ul>
            {data.map(c => (
              <li key={c.id} className="border-b border-line last:border-0">
                <Link href={`/conversations/${c.id}`} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-hover">
                  <span className="min-w-0">
                    <span className="block font-semibold">{c.name || c.email}</span>
                    <span className="block text-sm text-muted">
                      {c.topic} · {c.messages_count} message{c.messages_count === 1 ? '' : 's'} · {c.reference}
                    </span>
                  </span>
                  <span className="flex items-center gap-3 text-sm text-muted">
                    {c.assignee ? <span>{c.assignee.name}</span> : <span className="font-semibold text-gold-ink">Unassigned</span>}
                    <StatusBadge status={c.status} /> {ago(c.last_message_at)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <Empty title="Inbox zero">No conversations here.</Empty>
        )}
        <Pagination base="/conversations" params={sp} meta={meta} />
      </Section>
    </>
  )
}
