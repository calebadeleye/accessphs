import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { site } from '@/lib/site'
import { ContactForm } from '@/components/forms/ContactForm'
import { OpenChatButton } from '@/components/forms/OpenChatButton'
import { PageHero } from '@/components/sections/Blocks'
import { JsonLd, breadcrumbLd } from '@/components/JsonLd'
import { SectionDecor } from '@/components/decor/SectionDecor'
import { photos } from '@/content/photos'
import Image from 'next/image'

export const metadata: Metadata = {
  title: 'Book a demo or contact Access PHS',
  description: `Book a 30-minute demo of AccessEMR, Access Pharmacy, Access Billing, Access Telemedicine or Access Lab. Access PHS replies ${site.responseTime}. Call ${site.phone}.`,
  alternates: { canonical: '/contact' }
}

async function FormWithInterest({ searchParams }: { searchParams: PageProps<'/contact'>['searchParams'] }) {
  const sp = await searchParams
  const interest = typeof sp.interest === 'string' ? sp.interest : ''
  return <ContactForm defaultInterest={interest} />
}

export default function ContactPage({ searchParams }: PageProps<'/contact'>) {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Contact', path: '/contact' }])} />
      {/* The form sits in the first screen: the hero is kept short and has no large photo above it. */}
      <PageHero
        eyebrow="Book a demo or get in touch"
        plain="Let’s get your facility"
        accent="live."
        lead={`Tell us about your facility and what you want to improve. We reply ${site.responseTime}, usually much sooner.`}
      />
      <section id="form" className="container-page band band-glow pt-10 sm:pt-12 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <SectionDecor variant="leaf-right" />
        <Suspense fallback={<ContactForm />}>
          <FormWithInterest searchParams={searchParams} />
        </Suspense>
        <aside className="space-y-4" aria-label="Other ways to reach us">
          <div className="relative aspect-[16/9] overflow-hidden rounded-[var(--radius-card)] bg-canvas-deep">
            <Image src={photos.supportTeam.src} alt={photos.supportTeam.alt} fill sizes="(min-width: 1024px) 26rem, 92vw" className="object-cover object-[50%_30%]" />
            <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-ink">Real people reply, {site.responseTime}</span>
          </div>
          <div id="support" className="glass scroll-mt-28 rounded-[var(--radius-card)] p-6">
            <h2 className="text-xl font-normal">Prefer to talk?</h2>
            <ul className="mt-5 space-y-4 text-[0.97rem]">
              <li className="flex gap-3">
                <Phone className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
                <span>
                  <span className="block font-semibold">Phone and WhatsApp</span>
                  <a href={site.phoneHref} className="underline-offset-4 hover:underline">{site.phone}</a>
                </span>
              </li>
              <li className="flex gap-3">
                <Mail className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
                <span>
                  <span className="block font-semibold">Email</span>
                  <a href={`mailto:${site.email}`} className="underline-offset-4 hover:underline">{site.email}</a>
                </span>
              </li>
              <li className="flex gap-3">
                <MessageCircle className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
                <span>
                  <span className="block font-semibold">Message us</span>
                  <span className="text-muted">Ask a quick question in the chat. People reply, not AI.</span>
                  <OpenChatButton />
                </span>
              </li>
              <li className="flex gap-3">
                <Clock className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
                <span>
                  <span className="block font-semibold">Hours</span>
                  <span className="text-muted">{site.hours}</span>
                </span>
              </li>
              <li className="flex gap-3">
                <MapPin className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
                <span>
                  <span className="block font-semibold">Office</span>
                  <span className="text-muted">{site.address.street}, {site.address.city}, {site.address.country}</span>
                </span>
              </li>
            </ul>
          </div>
          <div className="glass rounded-[var(--radius-card)] p-6 text-[0.95rem] text-muted">
            <h2 className="font-sans text-base font-semibold tracking-normal text-ink">Existing client with a system issue?</h2>
            <p className="mt-2">Contact your facility’s support line or email {site.email} with your facility name, and we’ll route it to the right team.</p>
          </div>
        </aside>
      </section>
    </>
  )
}
