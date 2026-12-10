import type { Metadata } from 'next'
import { ExternalLink } from 'lucide-react'
import { api } from '@/lib/api'
import { can, getMe } from '@/lib/session'
import { NoAccess, PageHeader, Section } from '@/components/ui/Page'
import { ActionButton } from '@/components/ui/Action'
import type { Article, One } from '@/lib/types'
import { ArticleForm } from '../ArticleForm'
import { deleteArticle } from '../actions'

export const metadata: Metadata = { title: 'Edit article' }

export default async function EditArticlePage({ params }: PageProps<'/news/[id]'>) {
  if (!can(await getMe(), 'content')) return <NoAccess />
  const { id } = await params
  const { data: article } = await api<One<Article>>(`/news/${id}`)
  return (
    <>
      <PageHeader
        back={{ href: '/news', label: 'Newsroom' }}
        title={article.title}
        actions={
          <>
            {article.status === 'PUBLISHED' ? (
              <a className="btn btn-secondary" href={`${process.env.NEXT_PUBLIC_SITE_URL}/newsroom/${article.slug}`} target="_blank" rel="noreferrer">
                View on site <ExternalLink className="size-4" aria-hidden />
              </a>
            ) : null}
            <ActionButton size="md" variant="danger" action={deleteArticle.bind(null, article.id)} confirm={{ title: 'Delete this article?', body: 'This cannot be undone. To take it off the site, set it back to Draft instead.' }} confirmLabel="Delete">
              Delete
            </ActionButton>
          </>
        }
      />
      <Section>
        <ArticleForm article={article} />
      </Section>
    </>
  )
}
