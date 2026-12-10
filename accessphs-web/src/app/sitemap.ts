import type { MetadataRoute } from 'next'
import { getCareers, getNews, getProducts } from '@/lib/content'
import { site } from '@/lib/site'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, news, careers] = await Promise.all([getProducts(), getNews(), getCareers()])
  const u = (p: string) => `${site.url}${p}`
  return [
    { url: u('/'), changeFrequency: 'weekly', priority: 1 },
    { url: u('/products'), changeFrequency: 'monthly', priority: 0.9 },
    ...products.map(p => ({ url: u(`/products/${p.id}`), changeFrequency: 'monthly' as const, priority: 0.9 })),
    { url: u('/about'), changeFrequency: 'monthly', priority: 0.7 },
    { url: u('/milestones'), changeFrequency: 'monthly', priority: 0.5 },
    { url: u('/newsroom'), changeFrequency: 'weekly', priority: 0.7 },
    ...news.map(n => ({ url: u(`/newsroom/${n.slug}`), lastModified: n.published, changeFrequency: 'yearly' as const, priority: 0.6 })),
    { url: u('/careers'), changeFrequency: 'weekly', priority: 0.5 },
    ...careers.map(c => ({ url: u(`/careers/${c.id}`), changeFrequency: 'weekly' as const, priority: 0.4 })),
    { url: u('/resources'), changeFrequency: 'monthly', priority: 0.5 },
    { url: u('/contact'), changeFrequency: 'yearly', priority: 0.8 },
    { url: u('/make-payment'), changeFrequency: 'yearly', priority: 0.3 },
    { url: u('/privacy'), changeFrequency: 'yearly', priority: 0.2 }
  ]
}
