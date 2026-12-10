import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { getArticle, getNews } from '@/lib/content'
import { longDate } from '@/lib/format'
import { metaText, site } from '@/lib/site'
import { CtaBanner } from '@/components/sections/Blocks'
import { JsonLd, breadcrumbLd } from '@/components/JsonLd'

export async function generateStaticParams() {
  return (await getNews()).map(n => ({ slug: n.slug }))
}

export async function generateMetadata({ params }: PageProps<'/newsroom/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const a = await getArticle(slug)
  if (!a) return {}
  return {
    title: { absolute: `${a.metaTitle ?? a.title} | ${site.name}`.length <= 62 ? `${a.metaTitle ?? a.title} | ${site.name}` : (a.metaTitle ?? a.title) },
    description: metaText(a.metaDescription ?? a.body),
    alternates: { canonical: `/newsroom/${slug}` },
    openGraph: {
      type: 'article',
      url: `/newsroom/${slug}`,
      title: a.metaTitle ?? a.title,
      publishedTime: a.published,
      authors: [a.author],
      // The article's own image, else its photo, else the site's share card.
      images: [a.ogImage ?? a.photoUrl ?? '/opengraph-image']
    }
  }
}

export default async function ArticlePage({ params }: PageProps<'/newsroom/[slug]'>) {
  const { slug } = await params
  const [article, all] = await Promise.all([getArticle(slug), getNews()])
  if (!article) notFound()
  const more = all.filter(n => n.slug !== slug).slice(0, 2)
  const paragraphs = article.body.split(/\n{2,}/)

  return (
    <>
      <JsonLd
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'NewsArticle',
            headline: article.title,
            datePublished: article.published,
            dateModified: article.createdAt,
            author: { '@type': article.author.match(/team|communications/i) ? 'Organization' : 'Person', name: article.author },
            publisher: { '@id': `${site.url}/#organization` },
            mainEntityOfPage: `${site.url}/newsroom/${slug}`,
            articleSection: article.category,
            keywords: article.tags.join(', ')
          },
          breadcrumbLd([
            { name: 'Home', path: '/' },
            { name: 'Newsroom', path: '/newsroom' },
            { name: article.title, path: `/newsroom/${slug}` }
          ])
        ]}
      />
      <article className="container-page band band-grid pb-14 pt-10 sm:pt-16">
        <Link href="/newsroom" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-muted hover:text-ink">
          <ArrowLeft className="size-4" aria-hidden /> All news
        </Link>
        <header className="mt-6 max-w-3xl">
          <p className="flex flex-wrap items-center gap-3 text-sm">
            <span className="rounded-full bg-accent-wash px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-accent-strong">{article.category}</span>
            <time dateTime={article.published} className="text-muted">{longDate(article.published)}</time>
          </p>
          <h1 className="mt-5 text-4xl font-light sm:text-[3.4rem]">{article.title}</h1>
          <p className="mt-5 font-medium">By {article.author}</p>
        </header>
        <div className="prose-article mt-8 max-w-2xl border-t border-line pt-4">
          {paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        {article.tags.length ? (
          <ul className="mt-8 flex flex-wrap gap-2" aria-label="Tags">
            {article.tags.map(t => (
              <li key={t} className="rounded-full bg-white/70 px-3 py-1 text-sm">{t}</li>
            ))}
          </ul>
        ) : null}
      </article>
      {more.length ? (
        <section className="container-page band band-mist" aria-labelledby="more-news">
          <h2 id="more-news" className="text-2xl font-normal">More from the newsroom</h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2">
            {more.map(n => (
              <li key={n.slug} className="glass rounded-3xl p-6">
                <p className="text-sm text-muted">{longDate(n.published)}</p>
                <Link href={`/newsroom/${n.slug}`} className="mt-2 block text-xl font-bold hover:underline">{n.title}</Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <CtaBanner />
    </>
  )
}
