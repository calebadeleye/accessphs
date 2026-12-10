import type { Metadata } from 'next'
import { can, getMe } from '@/lib/session'
import { NoAccess, PageHeader, Section } from '@/components/ui/Page'
import { ArticleForm } from '../ArticleForm'

export const metadata: Metadata = { title: 'New article' }

export default async function NewArticlePage() {
  if (!can(await getMe(), 'content')) return <NoAccess />
  return (
    <>
      <PageHeader back={{ href: '/news', label: 'Newsroom' }} title="New article" description="Saved as a draft until you set it to Published." />
      <Section>
        <ArticleForm />
      </Section>
    </>
  )
}
