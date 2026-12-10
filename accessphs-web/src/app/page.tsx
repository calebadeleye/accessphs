import type { Metadata } from 'next'
import Link from 'next/link'
import { getJourney, getProducts, getStats, getTestimonials } from '@/lib/content'
import { generalFaqs } from '@/content/products'
import { site } from '@/lib/site'
import { Hero } from '@/components/sections/Hero'
import { SectionDots } from '@/components/layout/SectionDots'
import { CtaBanner, Faq, Journey, PeopleStrip, ProductCard, StatStrip } from '@/components/sections/Blocks'
import { TestimonialCarousel } from '@/components/sections/Testimonials'
import { LabScreen, PharmacyScreen, FloatChip } from '@/components/mockups/Screens'
import { SectionIntro } from '@/components/ui/Heading'
import { ButtonLink } from '@/components/ui/Button'
import { IconBadge } from '@/components/ui/Icon'
import { JsonLd, faqLd } from '@/components/JsonLd'
import Image from 'next/image'
import { photos } from '@/content/photos'
import { SectionDecor } from '@/components/decor/SectionDecor'

export const metadata: Metadata = {
  title: { absolute: `${site.name} | ${site.tagline}` },
  description: site.description,
  alternates: { canonical: '/' }
}

export default async function HomePage() {
  const [stats, products, journey, testimonials] = await Promise.all([getStats(), getProducts(), getJourney(), getTestimonials()])

  return (
    <>
      <JsonLd data={faqLd(generalFaqs)} />
      <SectionDots
        items={[
          { id: 'intro', label: 'Intro' },
          { id: 'products', label: 'Products' },
          { id: 'care', label: 'Closed-loop care' },
          { id: 'journey', label: 'How a visit flows' },
          { id: 'team', label: 'The team' },
          { id: 'stories', label: 'Stories' },
          { id: 'security', label: 'Security' },
          { id: 'faq', label: 'Questions' }
        ]}
      />
      <Hero />
      <StatStrip stats={stats} />

      {/* Products */}
      <section className="container-page relative isolate mt-24 sm:mt-32" id="products" aria-labelledby="products-heading">
        <SectionDecor variant="leaf-left" />
        <div className="grid gap-10 lg:grid-cols-[0.85fr_2fr] lg:gap-12 [&>*]:min-w-0">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className="eyebrow">The Access PHS suite</p>
            <h2 id="products-heading" className="mt-4 text-[2.15rem] font-normal sm:text-5xl">
              Five products, <span className="accent-word">one platform.</span>
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-muted">
              Start with the module you need most. Each one works on its own and connects to the rest when you grow.
            </p>
            <ButtonLink href="/products" variant="secondary" className="mt-8">
              Compare all products
            </ButtonLink>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {products.map((p, i) => (
              <li key={p.id} className={i === 0 ? 'sm:col-span-2' : ''}>
                <ProductCard product={p} featured={i === 0} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Closed loop: orders reach lab and pharmacy */}
      <section className="container-page relative isolate mt-24 sm:mt-36" id="care" aria-labelledby="loop-heading">
        <SectionDecor variant="lab" />
        <div className="grid items-center gap-14 lg:grid-cols-2 [&>*]:min-w-0">
          <div className="relative order-2 lg:order-1">
            <div className="arc inset-x-4 -top-8 bottom-10" aria-hidden />
            <div className="relative z-[1] ml-auto aspect-[4/5] w-[62%] overflow-hidden rounded-t-full bg-canvas-deep shadow-float">
              <Image
                src={photos.pharmacist.src}
                alt={photos.pharmacist.alt}
                fill
                sizes="(min-width: 1024px) 22rem, 60vw"
                className="object-cover"
              />
            </div>
            <div className="relative z-[2] -mt-36 grid gap-4 sm:-mt-44 sm:mr-20">
              <PharmacyScreen />
              <div className="sm:-mt-10 sm:ml-16">
                <LabScreen />
              </div>
            </div>
            <FloatChip label="Orders to pharmacy" value="Real time" hint="no paper, no re-typing" className="absolute left-0 top-16 z-[3] hidden animate-float sm:block lg:-left-4" />
          </div>
          <div className="order-1 lg:order-2">
            <SectionIntro
              eyebrow="Closed-loop care"
              plain="Write it once."
              accent="Every department sees it."
              lead="When a doctor prescribes or orders a test, it goes straight to the pharmacy queue and the lab worklist. Results come back to the chart and every item lands on the bill."
            />
            <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4">
              {[
                ['alert', 'Safety checks at prescribing'],
                ['boxes', 'Live stock by batch'],
                ['barcode', 'Sample tracking'],
                ['wallet', 'Nothing left unbilled']
              ].map(([icon, label]) => (
                <li key={label} className="flex flex-col items-center gap-3 text-center">
                  <IconBadge name={icon as 'alert'} size="lg" />
                  <span className="text-sm font-semibold leading-snug">{label}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Clinical journey */}
      <section className="container-page relative isolate mt-24 sm:mt-36" id="journey" aria-labelledby="journey-heading">
        <SectionDecor variant="pulse" />
        <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="eyebrow">How a visit flows</p>
            <h2 id="journey-heading" className="mt-4 text-[2.15rem] font-normal sm:text-5xl">
              From the front desk <span className="accent-word">to the final bill.</span>
            </h2>
          </div>
          <p className="max-w-md text-lg text-muted">Each step hands over to the next automatically, so patients wait less and staff re-type nothing.</p>
        </div>
        <Journey steps={journey} />
      </section>

      {/* People: the care team the platform is built for */}
      <section className="container-page relative isolate mt-24 sm:mt-36" id="team" aria-labelledby="people-heading">
        <SectionDecor variant="care" />
        <div className="max-w-2xl">
          <p className="eyebrow">Built for the whole team</p>
          <h2 id="people-heading" className="mt-4 text-[2.15rem] font-normal sm:text-5xl">
            Every role, <span className="accent-word">one record.</span>
          </h2>
          <p className="mt-5 text-[1.05rem] leading-relaxed text-muted sm:text-lg">
            From the front desk to the ward, the dispensary and the lab, everyone works from the same patient record, with access set by their role.
          </p>
        </div>
        <PeopleStrip />
      </section>

      {/* Testimonials */}
      <section className="container-page relative isolate mt-24 sm:mt-36" id="stories" aria-labelledby="stories-heading">
        <SectionDecor variant="leaf-right" />
        <div className="grid items-center gap-10 lg:grid-cols-[0.8fr_1.4fr]">
          <div>
            <p className="eyebrow">Real stories</p>
            <h2 id="stories-heading" className="mt-4 text-[2.15rem] font-normal sm:text-5xl">
              What our clients <span className="accent-word">say.</span>
            </h2>
            <p className="mt-5 text-lg text-muted">Hospitals, labs and patients using Access PHS every day.</p>
            <Link href="/about#share" className="mt-7 inline-flex min-h-12 items-center font-semibold underline underline-offset-4">
              Using Access PHS? Share your experience
            </Link>
          </div>
          <TestimonialCarousel items={testimonials} />
        </div>
      </section>

      {/* Trust: only what the platform verifiably does today (audit §9) */}
      <section className="container-page relative isolate mt-24 sm:mt-36" id="security" aria-labelledby="trust-heading">
        <SectionDecor variant="care" />
        <div className="grid gap-10 rounded-[2rem] border border-line bg-white p-7 sm:p-12 lg:grid-cols-[1fr_1.7fr]">
          <div>
            <p className="eyebrow">Security and privacy</p>
            <h2 id="trust-heading" className="mt-4 text-3xl font-normal sm:text-[2.6rem]">
              Patient data, <span className="accent-word">handled with care.</span>
            </h2>
            <p className="mt-4 text-muted">
              Read how we collect and use data in our{' '}
              <Link href="/privacy" className="font-semibold text-ink underline">
                privacy notice
              </Link>
              .
            </p>
          </div>
          <ol className="grid gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-2">
            {[
              ['Role-based access', 'Each staff role sees only the records and actions its job needs.'],
              ['Full audit trail', 'Every change to a record is logged with who made it and when.'],
              ['Encrypted connections', 'All traffic between your facility and the platform is encrypted.'],
              ['Corrections, not deletions', 'Results and vitals entered in error are corrected with a reason, never silently overwritten.']
            ].map(([title, body], i) => (
              <li key={title} className="bg-white p-6 sm:p-7">
                <span className="card-index">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mt-5 font-sans text-lg font-semibold tracking-normal text-ink">{title}</h3>
                <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* FAQ */}
      <section className="container-page relative isolate mt-24 sm:mt-36" id="faq" aria-labelledby="faq-heading">
        <SectionDecor variant="leaf-left" />
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.5fr]">
          <div>
            <p className="eyebrow">Questions</p>
            <h2 id="faq-heading" className="mt-4 text-[2.15rem] font-normal sm:text-5xl">
              Good to <span className="accent-word">know.</span>
            </h2>
          </div>
          <Faq faqs={generalFaqs} />
        </div>
      </section>

      <CtaBanner />
    </>
  )
}
