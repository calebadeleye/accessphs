import type { Metadata } from 'next'
import { Suspense } from 'react'
import { CheckCircle2, Clock3, HelpCircle, XCircle } from 'lucide-react'
import { verifyPayment } from '@/lib/actions'
import { money, longDate } from '@/lib/format'
import { site } from '@/lib/site'
import { ButtonLink } from '@/components/ui/Button'

export const metadata: Metadata = {
  title: 'Payment status',
  robots: { index: false, follow: false }
}

async function Result({ searchParams }: { searchParams: PageProps<'/make-payment/callback'>['searchParams'] }) {
  const sp = await searchParams
  const reference = typeof sp.reference === 'string' ? sp.reference : ''
  const trxref = typeof sp.trxref === 'string' ? sp.trxref : typeof sp.trxRef === 'string' ? sp.trxRef : ''
  const r = await verifyPayment(reference, trxref)
  const invoiceRef = r.invoice?.reference ?? reference

  if (r.status === 'success') {
    return (
      <div className="glass-strong rounded-[var(--radius-card)] p-8 sm:p-10">
        <CheckCircle2 className="size-12 text-ok" aria-hidden />
        <h1 className="mt-5 text-4xl font-extrabold">Payment received. Thank you.</h1>
        <p className="mt-3 text-lg text-muted">We’ve emailed your receipt. Keep it for your records.</p>
        <dl className="mt-8 grid gap-px overflow-hidden rounded-2xl bg-line/60 sm:grid-cols-3">
          {[
            ['Invoice', invoiceRef],
            ['Amount paid', r.amountPaid != null ? money(r.amountPaid, r.invoice?.currency) : '—'],
            ['Date', r.paidAt ? longDate(r.paidAt) : '—']
          ].map(([k, v]) => (
            <div key={k} className="bg-surface px-5 py-4">
              <dt className="text-xs font-semibold uppercase tracking-wider text-muted">{k}</dt>
              <dd className="mt-1 font-display text-lg font-bold">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          {r.receiptUrl ? <ButtonLink href={r.receiptUrl}>Download receipt</ButtonLink> : null}
          <ButtonLink href="/" variant="secondary">Back to home</ButtonLink>
        </div>
      </div>
    )
  }
  const pending = r.status === 'pending'
  const failed = r.status === 'failed'
  const Icon = pending ? Clock3 : failed ? XCircle : HelpCircle
  return (
    <div className="glass-strong rounded-[var(--radius-card)] p-8 sm:p-10">
      <Icon className={`size-12 ${failed ? 'text-alert' : 'text-warn'}`} aria-hidden />
      <h1 className="mt-5 text-4xl font-extrabold">
        {pending ? 'Your payment is processing' : failed ? 'The payment didn’t go through' : 'We couldn’t confirm this payment yet'}
      </h1>
      <p className="mt-3 text-lg text-muted">
        {pending
          ? 'Bank transfers can take a few minutes to confirm. We’ll email your receipt as soon as it does. You don’t need to pay again.'
          : failed
            ? 'You have not been charged. You can try again with another card or payment method.'
            : `If money left your account, don’t pay again. Email ${site.email} with invoice ${invoiceRef || 'number'} and we’ll confirm it for you.`}
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <ButtonLink href={`/make-payment${invoiceRef ? `?invoice=${encodeURIComponent(invoiceRef)}` : ''}`}>
          {failed ? 'Try again' : 'Check invoice status'}
        </ButtonLink>
        <ButtonLink href="/contact" variant="secondary">Contact billing</ButtonLink>
      </div>
    </div>
  )
}

export default function CallbackPage({ searchParams }: PageProps<'/make-payment/callback'>) {
  return (
    <section className="container-page max-w-3xl pt-12 sm:pt-20">
      <Suspense
        fallback={
          <div className="glass rounded-[var(--radius-card)] p-10" role="status">
            <p className="font-display text-2xl font-bold">Confirming your payment…</p>
            <p className="mt-2 text-muted">This takes a few seconds. Please don’t close this page.</p>
          </div>
        }
      >
        <Result searchParams={searchParams} />
      </Suspense>
    </section>
  )
}
