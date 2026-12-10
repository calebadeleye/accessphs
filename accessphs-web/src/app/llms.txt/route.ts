import { getNews, getProducts } from '@/lib/content'
import { generalFaqs, productDetails } from '@/content/products'
import { site } from '@/lib/site'

/**
 * /llms.txt: a plain-text summary of the company for AI assistants and answer engines (llmstxt.org),
 * built from the same content as the site so it never drifts from it.
 */
export async function GET() {
  const [products, news] = await Promise.all([getProducts(), getNews()])
  const u = (p: string) => `${site.url}${p}`
  const status = (s: string) => (s === 'live' ? 'available now' : s === 'beta' ? 'in beta' : 'in development')
  const lines = [
    `# ${site.fullName}`,
    '',
    `> ${site.description}`,
    '',
    `${site.fullName} is a health technology company headquartered in ${site.address.city}, ${site.address.country}. Contact: ${site.email}, ${site.phone}.`,
    '',
    '## Products',
    ...products.map(p => `- [${p.name}](${u(`/products/${p.id}`)}) (${status(p.status)}): ${productDetails[p.id]?.summary ?? p.description}`),
    '',
    '## Key pages',
    `- [Book a demo](${u('/contact')}): 30-minute demo; we reply ${site.responseTime}.`,
    `- [About](${u('/about')}): company, team and values.`,
    `- [Milestones](${u('/milestones')}): company history.`,
    `- [Careers](${u('/careers')}): open roles.`,
    `- [Pay an invoice](${u('/make-payment')}): clients pay Access PHS invoices online.`,
    `- [Privacy notice](${u('/privacy')})`,
    '',
    '## News',
    ...news.map(n => `- [${n.title}](${u(`/newsroom/${n.slug}`)})`),
    '',
    '## Frequently asked questions',
    ...generalFaqs.flatMap(f => [`### ${f.q}`, f.a, ''])
  ]
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } })
}
