import type { Metadata } from 'next'
import { site } from '@/lib/site'
import { PageHero } from '@/components/sections/Blocks'

export const metadata: Metadata = {
  title: 'Privacy notice: how we handle your data',
  description: 'How Access Providence Healthcare Systems (Access PHS) collects, uses and protects personal data on this website, under the Nigeria Data Protection Act.',
  alternates: { canonical: '/privacy' }
}

/*
  DRAFT for legal review before launch (audit §9): confirm retention periods, processors and the
  data protection contact. Keep this page in step with what the backend actually stores.
*/
export default function PrivacyPage() {
  return (
    <>
      <PageHero eyebrow="Privacy" plain="Your data," accent="explained plainly." lead="This notice covers the accessphs.com website. Patient data in our clinical products is governed by each facility’s agreement with us." />
      <section className="container-page band band-glow pt-10 sm:pt-12">
        <div className="prose-article glass max-w-3xl rounded-[var(--radius-card)] p-7 sm:p-10">
          <h2>Who we are</h2>
          <p>{site.legalName} (“Access PHS”), {site.address.street}, {site.address.city}, {site.address.country}, is responsible for personal data collected on this website.</p>
          <h2>What we collect and why</h2>
          <p><strong>Demo and contact enquiries:</strong> your name, organisation, email, phone and message, so we can reply and arrange a demo.</p>
          <p><strong>Chat messages:</strong> your messages, name and email, so our team can answer you by email.</p>
          <p><strong>Job applications:</strong> your CV and the details you provide, to assess your application.</p>
          <p><strong>Invoice payments:</strong> the invoice number and billing email you enter, to find your invoice and send a receipt. Card and bank details are entered on Paystack’s checkout and never reach us.</p>
          <p><strong>Email updates:</strong> if you ask to receive product news and event invitations, your name, organisation and email. Every email has an unsubscribe link, and we keep a record of unsubscribes so you are never emailed again.</p>
          <p><strong>Testimonials:</strong> your name, role and words, published only with your consent.</p>
          <p><strong>Website analytics:</strong> privacy-friendly, cookie-free statistics about which pages are visited, to improve the site.</p>
          <h2>Legal basis</h2>
          <p>We rely on your consent (enquiries, testimonials, applications), on contract (invoices and payments) and on our legitimate interest in running a secure website, in line with the Nigeria Data Protection Act 2023.</p>
          <h2>Who we share it with</h2>
          <p>Only service providers that help us run this site and our business, such as our hosting, email and payment providers, under contracts that protect your data. We do not sell personal data.</p>
          <h2>How long we keep it</h2>
          <p>Enquiries and chat messages: up to 24 months after our last contact. Unsuccessful job applications: 12 months. Payment records: as long as tax law requires.</p>
          <h2>Your rights</h2>
          <p>You can ask to see, correct, delete or move your data, or withdraw consent, at any time. Email <a href={`mailto:${site.email}`}>{site.email}</a> with the subject “Data request”. You can also complain to the Nigeria Data Protection Commission.</p>
        </div>
      </section>
    </>
  )
}
