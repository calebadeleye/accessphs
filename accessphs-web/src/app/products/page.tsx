import type { Metadata } from 'next'
import Link from 'next/link'
import { getProducts } from '@/lib/content'
import { productDetails } from '@/content/products'
import { CtaBanner, PageHero, ProductCard } from '@/components/sections/Blocks'
import { Icon } from '@/components/ui/Icon'
import { JsonLd, breadcrumbLd } from '@/components/JsonLd'
import { SectionDecor } from '@/components/decor/SectionDecor'

export const metadata: Metadata = {
  title: 'Products: EMR, Pharmacy, Billing, Telemedicine and Lab software',
  description:
    'Compare the Access PHS products: AccessEMR electronic medical records, Access Pharmacy, Access Billing for HMO claims, Access Telemedicine and Access Lab. Each runs standalone or as one connected platform.',
  alternates: { canonical: '/products' }
}

export default async function ProductsPage() {
  const products = await getProducts()
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Products', path: '/products' }])} />
      <PageHero
        eyebrow="Products"
        plain="Software for every part of"
        accent="your facility."
        lead="Clinical, operational and financial modules that share one patient record. Start with one, add the rest when you’re ready."
      />
      <section className="container-page relative isolate mt-10" aria-label="All products">
        <SectionDecor variant="lab" />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map(p => (
            <li key={p.id}>
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      </section>

      <section className="container-page relative isolate mt-24" aria-labelledby="compare-heading">
        <SectionDecor variant="pulse" />
        <h2 id="compare-heading" className="text-3xl font-normal sm:text-4xl">
          Which product <span className="accent-word">is right for you?</span>
        </h2>
        <div className="mt-8 overflow-x-auto rounded-[var(--radius-card)] border border-white/80 bg-white/50">
          <table className="w-full min-w-[44rem] text-left text-[0.95rem]">
            <caption className="sr-only">Access PHS products compared</caption>
            <thead>
              <tr className="border-b border-line text-xs uppercase tracking-wider text-muted">
                <th scope="col" className="px-6 py-4 font-semibold">Product</th>
                <th scope="col" className="px-6 py-4 font-semibold">Best for</th>
                <th scope="col" className="px-6 py-4 font-semibold">Deployment</th>
                <th scope="col" className="px-6 py-4 font-semibold">Pricing</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/70">
              {products.map(p => {
                const d = productDetails[p.id]
                return (
                  <tr key={p.id}>
                    <th scope="row" className="px-6 py-4">
                      <Link href={`/products/${p.id}`} className="flex items-center gap-3 font-semibold hover:underline">
                        <Icon name={d?.icon ?? 'stethoscope'} className="size-5 text-accent" />
                        {p.name}
                      </Link>
                    </th>
                    <td className="px-6 py-4 text-muted">{d?.audience.slice(0, 2).join(', ')}</td>
                    <td className="px-6 py-4 text-muted">{p.deployment}</td>
                    <td className="px-6 py-4 text-muted">{p.price}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
      <CtaBanner />
    </>
  )
}
