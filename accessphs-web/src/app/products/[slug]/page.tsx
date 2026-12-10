import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Check } from 'lucide-react'
import { getProduct, getProducts } from '@/lib/content'
import { productDetails } from '@/content/products'
import { metaText, site } from '@/lib/site'
import { CtaBanner, Faq, ProductCard } from '@/components/sections/Blocks'
import { screenFor } from '@/components/mockups/Screens'
import { ButtonLink } from '@/components/ui/Button'
import { IconBadge } from '@/components/ui/Icon'
import { StatusTag } from '@/components/ui/Heading'
import { JsonLd, breadcrumbLd, faqLd } from '@/components/JsonLd'
import { SectionDecor } from '@/components/decor/SectionDecor'

export async function generateStaticParams() {
  const products = await getProducts()
  return products.map(p => ({ slug: p.id }))
}

export async function generateMetadata({ params }: PageProps<'/products/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const product = await getProduct(slug)
  if (!product) return {}
  const d = productDetails[slug]
  return {
    title: d?.seoTitle ?? product.name,
    description: d?.metaDescription ?? metaText(d?.summary ?? product.description),
    alternates: { canonical: `/products/${slug}` }
  }
}

export default async function ProductPage({ params }: PageProps<'/products/[slug]'>) {
  const { slug } = await params
  const [product, all] = await Promise.all([getProduct(slug), getProducts()])
  if (!product) notFound()
  const d = productDetails[slug]
  const Screen = screenFor[slug]
  const others = all.filter(p => p.id !== slug).slice(0, 3)

  return (
    <>
      <JsonLd
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: product.name,
            description: d?.summary ?? product.description,
            applicationCategory: 'HealthApplication',
            operatingSystem: 'Web browser',
            url: `${site.url}/products/${slug}`,
            featureList: [...product.features, ...(d?.capabilities.map(c => c.title) ?? [])],
            publisher: { '@id': `${site.url}/#organization` },
            // Only products people can get today carry an offer.
            ...(product.status === 'live' ? { offers: { '@type': 'Offer', description: product.price, url: `${site.url}/contact` } } : {})
          },
          breadcrumbLd([
            { name: 'Home', path: '/' },
            { name: 'Products', path: '/products' },
            { name: product.name, path: `/products/${slug}` }
          ]),
          ...(d?.faqs.length ? [faqLd(d.faqs)] : [])
        ]}
      />

      <section className="container-page band band-grid pb-14 pt-10 sm:pt-16">
        <SectionDecor variant="page" />
        <nav aria-label="Breadcrumb" className="text-sm text-muted">
          <Link href="/products" className="hover:text-ink">Products</Link> <span aria-hidden>/</span> <span className="text-ink">{product.name}</span>
        </nav>
        <div className="mt-8 grid items-center gap-12 lg:grid-cols-[1fr_1.05fr] [&>*]:min-w-0">
          <div className="animate-rise">
            <div className="flex items-center gap-3">
              {d ? <IconBadge name={d.icon} /> : null}
              <StatusTag status={product.status} />
              <span className="text-sm text-muted">{product.category} · {product.deployment}</span>
            </div>
            <p className="mt-6 font-display text-xl font-bold text-muted">{product.name}</p>
            <h1 className="mt-2 text-[2.6rem] font-light sm:text-6xl">
              {d?.headline[0] ?? product.name} {d ? <span className="accent-word">{d.headline[1]}</span> : null}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">{d?.summary ?? product.description}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href={`/contact?interest=${encodeURIComponent(product.name)}`}>
                {product.status === 'beta' ? 'Join the beta' : `Book a ${product.name} demo`}
              </ButtonLink>
            </div>
            <ul className="mt-8 grid gap-2.5">
              {product.features.map(f => (
                <li key={f} className="flex items-center gap-3 font-medium">
                  <span className="inline-flex size-6 items-center justify-center rounded-full bg-accent-wash text-accent-strong">
                    <Check className="size-3.5" aria-hidden />
                  </span>
                  {f}
                </li>
              ))}
            </ul>
          </div>
          {Screen ? (
            <div className="relative">
              <div className="arc inset-x-6 -top-6 bottom-6" aria-hidden />
              <div className="absolute inset-x-12 -top-2 bottom-10 rounded-t-full bg-gradient-to-b from-white/90 to-transparent" aria-hidden />
              <div className="relative pt-12">
                <Screen />
              </div>
            </div>
          ) : null}
        </div>
      </section>

      {d ? (
        <>
          <section className="container-page band band-mist" aria-labelledby="problem-heading">
            <SectionDecor variant="leaf-right" />
            <div className="glass grid gap-8 rounded-[2rem] p-7 sm:p-12 lg:grid-cols-[1fr_1.4fr]">
              <h2 id="problem-heading" className="text-3xl font-normal sm:text-4xl">
                The problem <span className="accent-word">it solves</span>
              </h2>
              <div>
                <p className="text-lg leading-relaxed text-ink-soft">{d.problem}</p>
                <h3 className="mt-8 font-sans text-sm font-bold uppercase tracking-[0.14em] text-muted">Built for</h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {d.audience.map(a => (
                    <li key={a} className="rounded-full bg-white px-3.5 py-1.5 text-sm font-medium">{a}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <section className="container-page band band-gold" aria-labelledby="cap-heading">
            <SectionDecor variant="lab" />
            <h2 id="cap-heading" className="max-w-2xl text-[2.15rem] font-normal sm:text-5xl">
              What {product.name} <span className="accent-word">does</span>
            </h2>
            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {d.capabilities.map(c => (
                <li key={c.title} className="glass rounded-[var(--radius-card)] p-6">
                  <IconBadge name={c.icon} />
                  <h3 className="mt-6 text-xl font-bold">{c.title}</h3>
                  <p className="mt-2 leading-relaxed text-muted">{c.body}</p>
                </li>
              ))}
            </ul>
            <p className="mt-8 max-w-3xl rounded-2xl border-l-4 border-accent-bright bg-white/50 px-6 py-5 text-lg leading-relaxed">
              <strong className="font-semibold">Works with the suite. </strong>
              {d.connects}
            </p>
          </section>

          <section className="container-page band band-grid" aria-labelledby="pfaq-heading">
            <SectionDecor variant="care" />
            <div className="grid gap-10 lg:grid-cols-[0.8fr_1.5fr]">
              <h2 id="pfaq-heading" className="text-[2.15rem] font-normal sm:text-5xl">
                {product.name} <span className="accent-word">FAQs</span>
              </h2>
              <Faq faqs={d.faqs} />
            </div>
          </section>
        </>
      ) : null}

      <section className="container-page band band-glow" aria-labelledby="more-heading">
        <SectionDecor variant="leaf-left" />
        <h2 id="more-heading" className="text-3xl font-normal">More from the suite</h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {others.map(p => (
            <li key={p.id}>
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      </section>
      <CtaBanner plain={`See ${product.name}`} accent="in action." />
    </>
  )
}
