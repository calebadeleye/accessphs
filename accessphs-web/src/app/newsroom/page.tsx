import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { getNews } from '@/lib/content'
import { longDate } from '@/lib/format'
import { PageHero } from '@/components/sections/Blocks'
import { JsonLd, breadcrumbLd } from '@/components/JsonLd'
import { SectionDecor } from '@/components/decor/SectionDecor'

export const metadata: Metadata = {
  title: 'Newsroom: rollouts, releases and field notes',
  description: 'News from Access PHS: product releases, facility rollouts and engineering notes from the team building digital health infrastructure for Africa.',
  alternates: { canonical: '/newsroom' }
}

export default async function NewsroomPage() {
  const news = await getNews()
  const [lead, ...rest] = news
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Newsroom', path: '/newsroom' }])} />
      <PageHero eyebrow="Newsroom" plain="What we’re shipping," accent="and who’s live." lead="Rollouts, product releases and field notes from the team." />
      <section className="container-page band band-glow pt-10 sm:pt-12">
        <SectionDecor variant="leaf-left" />
        {news.length === 0 ? (
          <p className="glass rounded-[var(--radius-card)] p-8 text-lg text-muted">
            No stories yet. Follow our progress on the <Link href="/milestones" className="font-semibold text-ink underline">milestones</Link> page.
          </p>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {lead ? <ArticleCard article={lead} large /> : null}
            <div className="grid gap-4">
              {rest.map(a => (
                <ArticleCard key={a.slug} article={a} />
              ))}
            </div>
          </div>
        )}
      </section>
    </>
  )
}

function ArticleCard({ article, large = false }: { article: Awaited<ReturnType<typeof getNews>>[number]; large?: boolean }) {
  return (
    <article className={`glass group relative flex flex-col rounded-[var(--radius-card)] p-6 sm:p-8 ${large ? 'min-h-80 justify-end bg-white/70' : ''}`}>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <span className="rounded-full bg-accent-wash px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-accent-strong">{article.category}</span>
        <time dateTime={article.published} className="text-muted">{longDate(article.published)}</time>
      </div>
      <h2 className={`mt-4 font-bold ${large ? 'text-3xl sm:text-4xl' : 'text-xl sm:text-2xl'}`}>
        <Link href={`/newsroom/${article.slug}`} className="after:absolute after:inset-0 after:rounded-[var(--radius-card)]">
          {article.title}
        </Link>
      </h2>
      <p className="mt-3 leading-relaxed text-muted">{article.body}</p>
      <p className="mt-5 flex items-center justify-between text-sm font-medium">
        <span>{article.author}</span>
        <ArrowUpRight className="size-5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
      </p>
    </article>
  )
}
