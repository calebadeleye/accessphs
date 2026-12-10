'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import { AlertCircle, Ban, CheckCircle2, Clock3, FileSearch, Lock, Receipt, WifiOff } from 'lucide-react'
import { lookupInvoice, startPayment, type InvoiceLookup } from '@/lib/actions'
import type { Invoice } from '@/lib/types'
import { site } from '@/lib/site'
import { money, shortDate as date } from '@/lib/format'
import { Button } from '@/components/ui/Button'
import { Field, Input } from './Field'


/**
 * Invoice lookup and payment. Every outcome has its own clear message (audit §7):
 * not found, invalid, already paid, void, expired/overdue, and service unavailable.
 */
export function InvoicePayment({ initialReference = '' }: { initialReference?: string }) {
  const [result, setResult] = useState<InvoiceLookup | null>(null)
  const [lookupEmail, setLookupEmail] = useState('')
  const [isLooking, startLookup] = useTransition()
  const autoRan = useRef(false)

  // Links in invoice emails carry ?invoice=…, so look it up straight away.
  useEffect(() => {
    if (!initialReference || autoRan.current) return
    autoRan.current = true
    startLookup(async () => setResult(await lookupInvoice({ reference: initialReference })))
  }, [initialReference])

  function onLookup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const reference = String(fd.get('reference') ?? '')
    const email = String(fd.get('email') ?? '').trim()
    setLookupEmail(email)
    startLookup(async () => setResult(await lookupInvoice({ reference, email: email || undefined })))
  }

  const notFound = result && !result.ok ? result : null

  return (
    <div className="grid gap-6">
      <form onSubmit={onLookup} noValidate className="glass grid gap-5 rounded-[var(--radius-card)] p-6 sm:grid-cols-[1fr_1fr_auto] sm:items-start sm:p-8">
        <Field label="Invoice number" name="reference" hint="Printed at the top of your invoice, e.g. INV-2026-0042">
          <Input
            name="reference"
            defaultValue={initialReference}
            required
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
            placeholder="INV-2026-0042"
            className="font-mono uppercase"
          />
        </Field>
        <Field label="Billing email" name="email" optional>
          <Input name="email" type="email" inputMode="email" autoComplete="email" placeholder="accounts@yourfacility.com" />
        </Field>
        <Button type="submit" disabled={isLooking} aria-busy={isLooking} className="sm:mt-[1.85rem]">
          {isLooking ? 'Finding…' : 'Find invoice'}
        </Button>
      </form>

      <div aria-live="polite">
        {notFound ? (
          <Notice
            tone={notFound.reason === 'unavailable' ? 'warn' : 'alert'}
            icon={notFound.reason === 'unavailable' ? WifiOff : notFound.reason === 'invalid' ? AlertCircle : FileSearch}
            title={notFound.reason === 'unavailable' ? 'Payments are briefly unavailable' : notFound.reason === 'invalid' ? 'Check the details' : 'No matching invoice'}
            body={notFound.message}
          />
        ) : null}
        {result?.ok ? <InvoiceCard invoice={result.invoice} defaultEmail={lookupEmail} /> : null}
      </div>
    </div>
  )
}

function InvoiceCard({ invoice, defaultEmail }: { invoice: Invoice; defaultEmail: string }) {
  const [error, setError] = useState<string | null>(null)
  const [isPaying, startPay] = useTransition()

  function onPay(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const email = String(new FormData(e.currentTarget).get('receiptEmail') ?? '').trim()
    setError(null)
    startPay(async () => {
      const res = await startPayment({ invoiceId: invoice.id, reference: invoice.reference, email })
      if (res && !res.ok) setError(res.message)
    })
  }

  return (
    <article className="glass-strong overflow-hidden rounded-[var(--radius-card)]">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-line/70 p-6 sm:p-8">
        <div>
          <p className="font-mono text-sm font-semibold text-muted">{invoice.reference}</p>
          <h2 className="mt-1 text-2xl font-bold sm:text-3xl">{invoice.clientName}</h2>
          <p className="mt-1 text-muted">{invoice.description}</p>
        </div>
        <InvoiceBadge status={invoice.status} />
      </header>
      <dl className="grid grid-cols-2 gap-px bg-line/60 sm:grid-cols-4">
        {[
          ['Invoice total', money(invoice.amount, invoice.currency)],
          ['Amount due', money(invoice.amountDue, invoice.currency)],
          ['Issued', date(invoice.issuedAt)],
          ['Due', date(invoice.dueAt)]
        ].map(([k, v]) => (
          <div key={k} className="bg-surface px-6 py-4 sm:px-8">
            <dt className="text-xs font-semibold uppercase tracking-wider text-muted">{k}</dt>
            <dd className="mt-1 font-display text-lg font-bold">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="p-6 sm:p-8">
        {invoice.status === 'open' && (
          <form onSubmit={onPay} className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
            <Field label="Send the receipt to" name="receiptEmail">
              <Input name="receiptEmail" type="email" inputMode="email" autoComplete="email" defaultValue={defaultEmail} required />
            </Field>
            <Button type="submit" disabled={isPaying} aria-busy={isPaying} className="sm:mb-0">
              {isPaying ? 'Opening secure checkout…' : `Pay ${money(invoice.amountDue, invoice.currency)}`}
            </Button>
            <p className="flex items-center gap-2 text-sm text-muted sm:col-span-2">
              <Lock className="size-4" aria-hidden /> You’ll pay on Paystack’s secure checkout by card, bank transfer or USSD. We never see your card details.
            </p>
            {error ? <p role="alert" className="text-sm font-medium text-alert sm:col-span-2">{error}</p> : null}
          </form>
        )}
        {invoice.status === 'paid' && (
          <Notice
            tone="ok"
            icon={CheckCircle2}
            title="This invoice is already paid"
            body={`Payment was received${invoice.paidAt ? ` on ${date(invoice.paidAt)}` : ''}. No further action is needed, and you won’t be charged twice.`}
            action={invoice.receiptUrl ? { href: invoice.receiptUrl, label: 'Download receipt' } : undefined}
          />
        )}
        {invoice.status === 'void' && (
          <Notice tone="neutral" icon={Ban} title="This invoice was cancelled" body={`It no longer needs payment. If you were sent a replacement, use that invoice number, or email ${site.email}.`} />
        )}
        {invoice.status === 'expired' && (
          <Notice
            tone="warn"
            icon={Clock3}
            title="This invoice can’t be paid online any more"
            body={`It passed its payment window on ${date(invoice.dueAt)}. Email ${site.email} and we’ll send you an updated invoice.`}
          />
        )}
        {invoice.status === 'unavailable' && (
          <Notice tone="warn" icon={WifiOff} title="Payment is temporarily unavailable" body={`Your invoice is safe. Please try again shortly or email ${site.email}.`} />
        )}
      </div>
    </article>
  )
}

function InvoiceBadge({ status }: { status: Invoice['status'] }) {
  const map = {
    open: ['Awaiting payment', 'bg-warn-wash text-warn'],
    paid: ['Paid', 'bg-ok-wash text-ok'],
    void: ['Cancelled', 'bg-canvas-deep text-muted'],
    expired: ['Overdue', 'bg-alert-wash text-alert'],
    unavailable: ['Unavailable', 'bg-canvas-deep text-muted']
  } as const
  const [label, cls] = map[status]
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold uppercase tracking-wider ${cls}`}>
      <Receipt className="size-3.5" aria-hidden />
      {label}
    </span>
  )
}

export function Notice({
  tone,
  icon: I,
  title,
  body,
  action
}: {
  tone: 'ok' | 'warn' | 'alert' | 'neutral'
  icon: React.ComponentType<{ className?: string }>
  title: string
  body: string
  action?: { href: string; label: string }
}) {
  const cls = {
    ok: 'border-ok/20 bg-ok-wash text-ok',
    warn: 'border-warn/20 bg-warn-wash text-warn',
    alert: 'border-alert/20 bg-alert-wash text-alert',
    neutral: 'border-line bg-canvas-deep text-ink-soft'
  }[tone]
  return (
    <div role={tone === 'alert' ? 'alert' : 'status'} className={`flex gap-4 rounded-2xl border p-5 ${cls}`}>
      <I className="mt-0.5 size-6 shrink-0" />
      <div className="text-ink">
        <p className="font-semibold">{title}</p>
        <p className="mt-1 text-[0.95rem] text-ink-soft">{body}</p>
        {action ? (
          <a href={action.href} className="mt-3 inline-block font-semibold underline">
            {action.label}
          </a>
        ) : null}
      </div>
    </div>
  )
}
