import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Lock, Mail, ShieldCheck } from 'lucide-react'
import { site } from '@/lib/site'
import { InvoicePayment } from '@/components/forms/InvoicePayment'
import { PageHero } from '@/components/sections/Blocks'
import { SectionDecor } from '@/components/decor/SectionDecor'

export const metadata: Metadata = {
  title: 'Pay an Access PHS invoice',
  description: 'Access PHS clients can find an invoice by its number and pay it securely online by card, bank transfer or USSD. No account needed.',
  alternates: { canonical: '/make-payment' }
}

async function WithReference({ searchParams }: { searchParams: PageProps<'/make-payment'>['searchParams'] }) {
  const sp = await searchParams
  return <InvoicePayment initialReference={typeof sp.invoice === 'string' ? sp.invoice : ''} />
}

export default function MakePaymentPage({ searchParams }: PageProps<'/make-payment'>) {
  return (
    <>
      <PageHero
        eyebrow="Client payments"
        plain="Find and pay"
        accent="your invoice."
        lead="Enter the invoice number from the invoice we emailed you. No account or password needed."
      />
      <section className="container-page band band-glow pt-10 sm:pt-12 grid gap-8 lg:grid-cols-[1.8fr_1fr]">
        <SectionDecor variant="care" />
        <Suspense fallback={<InvoicePayment />}>
          <WithReference searchParams={searchParams} />
        </Suspense>
        <aside className="glass h-fit rounded-[var(--radius-card)] p-6 text-[0.95rem]" aria-label="About online payments">
          <ul className="space-y-5">
            <li className="flex gap-3">
              <Lock className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
              <span><span className="block font-semibold">Secure checkout</span><span className="text-muted">Payments are processed by Paystack. Access PHS never sees or stores your card details.</span></span>
            </li>
            <li className="flex gap-3">
              <Mail className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
              <span><span className="block font-semibold">Instant receipt</span><span className="text-muted">We email a receipt as soon as payment is confirmed, and the invoice is marked paid.</span></span>
            </li>
            <li className="flex gap-3">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
              <span><span className="block font-semibold">No double charges</span><span className="text-muted">A paid invoice can’t be paid again online.</span></span>
            </li>
          </ul>
          <p className="mt-6 border-t border-line pt-5 text-muted">
            Questions about an invoice? Email <a className="font-semibold text-ink underline" href={`mailto:${site.email}`}>{site.email}</a>.
          </p>
        </aside>
      </section>
    </>
  )
}
