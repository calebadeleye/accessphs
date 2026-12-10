import type { Metadata } from 'next'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import { api } from '@/lib/api'
import { can, getMe } from '@/lib/session'
import { date, isFuture } from '@/lib/format'
import { Empty, NoAccess, PageHeader, Section, StatusBadge } from '@/components/ui/Page'
import { Pagination, Toolbar } from '@/components/ui/Toolbar'
import type { Article, Paged } from '@/lib/types'

export const metadata: Metadata = { title: 'Newsroom' }

export default async function NewsPage({ searchParams }: PageProps<'/news'>) {
  if (!can(await getMe(), 'content')) return <NoAccess />
  const sp = await searchParams
  const { data, meta } = await api<Paged<Article>>('/news', { query: { q: sp.q as string, status: sp.status as string, page: sp.page as string } })
  return (
    <>
      <PageHeader
        title="Newsroom"
        actions={
          <Link className="btn btn-primary" href="/news/new">
            <Plus className="size-4" aria-hidden /> New article
          </Link>
        }
      />
      <Section>
        <Toolbar base="/news" params={sp} placeholder="Search headlines" tabs={[['', 'All'], ['PUBLISHED', 'Published'], ['DRAFT', 'Drafts']]} />
        {data.length ? (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Headline</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {data.map(a => {
                  const scheduled = a.status === 'PUBLISHED' && isFuture(a.published_at)
                  return (
                    <tr key={a.id}>
                      <td>
                        <Link className="font-semibold text-navy hover:underline" href={`/news/${a.id}`}>
                          {a.title}
                        </Link>
                        <span className="block text-xs text-muted">by {a.author}</span>
                      </td>
                      <td>{a.category}</td>
                      <td>{scheduled ? <StatusBadge status="pending" label="Scheduled" /> : <StatusBadge status={a.status === 'PUBLISHED' ? 'published' : 'draft'} />}</td>
                      <td className="whitespace-nowrap text-muted">{date(a.published_at ?? a.updated_at)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty title="No articles" />
        )}
        <Pagination base="/news" params={sp} meta={meta} />
      </Section>
    </>
  )
}
