import 'server-only'
import { cacheLife, cacheTag } from 'next/cache'
import type {
  Career,
  JourneyStep,
  Leader,
  Milestone,
  NewsArticle,
  Product,
  Resource,
  Stat,
  Testimonial,
  Value
} from './types'

import seedCareers from '@/content/seed/careers.json'
import seedJourney from '@/content/seed/how-it-works.json'
import seedLeaders from '@/content/seed/leadership.json'
import seedMilestones from '@/content/seed/milestones.json'
import seedNews from '@/content/seed/news.json'
import seedProducts from '@/content/seed/products.json'
import seedResources from '@/content/seed/resources.json'
import seedStats from '@/content/seed/stats.json'
import seedTestimonials from '@/content/seed/testimonials.json'
import seedValues from '@/content/seed/values.json'

/**
 * Content comes from the backend's public `/marketing/*` API when ACCESSPHS_API_URL is set
 * (e.g. https://api.accessphs.com/api). Without it, or if the API is down, pages render from the
 * bundled seed content so the site never shows an empty Newsroom or blank sections (audit §1, §4).
 */
const API_URL = process.env.ACCESSPHS_API_URL?.replace(/\/$/, '')

async function fromApi<T>(path: string, fallback: T): Promise<T> {
  if (!API_URL) return fallback
  try {
    const res = await fetch(`${API_URL}/marketing${path}`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(6000)
    })
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
    const json = (await res.json()) as { data?: T }
    if (json.data === undefined || (Array.isArray(json.data) && json.data.length === 0 && Array.isArray(fallback) && fallback.length > 0)) {
      return fallback
    }
    return json.data
  } catch (error) {
    console.warn(`[content] ${path} fell back to seed content:`, (error as Error).message)
    return fallback
  }
}

export async function getStats() {
  'use cache'
  cacheLife('hours')
  cacheTag('stats')
  return fromApi<Stat[]>('/stats', seedStats as Stat[])
}

export async function getProducts() {
  'use cache'
  cacheLife('hours')
  cacheTag('products')
  return fromApi<Product[]>('/products', seedProducts as Product[])
}

export async function getProduct(slug: string) {
  'use cache'
  cacheLife('hours')
  cacheTag('products', `product:${slug}`)
  const products = await getProducts()
  return products.find(p => p.id === slug) ?? null
}

export async function getJourney() {
  'use cache'
  cacheLife('days')
  cacheTag('journey')
  return fromApi<JourneyStep[]>('/how-it-works', seedJourney as JourneyStep[])
}

export async function getValues() {
  'use cache'
  cacheLife('days')
  cacheTag('values')
  return fromApi<Value[]>('/values', seedValues as Value[])
}

export async function getLeaders() {
  'use cache'
  cacheLife('days')
  cacheTag('leadership')
  return fromApi<Leader[]>('/leadership', seedLeaders as Leader[])
}

export async function getMilestones() {
  'use cache'
  cacheLife('days')
  cacheTag('milestones')
  return fromApi<Milestone[]>('/milestones', seedMilestones as Milestone[])
}

export async function getNews() {
  'use cache'
  cacheLife('hours')
  cacheTag('news')
  const items = await fromApi<NewsArticle[]>('/news', seedNews as NewsArticle[])
  return items
    .filter(n => n.status === 'PUBLISHED')
    .sort((a, b) => b.published.localeCompare(a.published))
}

export async function getArticle(slug: string) {
  'use cache'
  cacheLife('hours')
  cacheTag('news', `news:${slug}`)
  const items = await getNews()
  return items.find(n => n.slug === slug) ?? null
}

export async function getTestimonials() {
  'use cache'
  cacheLife('hours')
  cacheTag('testimonials')
  return fromApi<Testimonial[]>('/testimonials', seedTestimonials as Testimonial[])
}

export async function getCareers() {
  'use cache'
  cacheLife('hours')
  cacheTag('careers')
  const items = await fromApi<Career[]>('/careers', seedCareers as Career[])
  return items.filter(c => c.status === 'OPEN')
}

export async function getCareer(slug: string) {
  'use cache'
  cacheLife('hours')
  cacheTag('careers', `career:${slug}`)
  const items = await getCareers()
  return items.find(c => c.id === slug) ?? null
}

export async function getResources() {
  'use cache'
  cacheLife('hours')
  cacheTag('resources')
  return fromApi<Resource[]>('/resources', seedResources as Resource[])
}
