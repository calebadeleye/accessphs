import type { Metadata } from 'next'
import Link from 'next/link'
import { ExternalLink } from 'lucide-react'
import { api } from '@/lib/api'
import { can, getMe } from '@/lib/session'
import { date, dateTime, isWithin, money } from '@/lib/format'
import { Details, Empty, NoAccess, PageHeader, Section, StatusBadge } from '@/components/ui/Page'
import { ActionButton } from '@/components/ui/Action'
import type { Client, Invoice, One, Paged } from '@/lib/types'
import { InvoiceForm } from '../InvoiceForm'
import { PaymentsTable } from '../PaymentsTable'
import { CopyLink } from '../CopyLink'
import { markPaid, remindInvoice, sendInvoice, voidInvoice } from '../actions'

export const metadata: Metadata = { title: 'Invoice' }

export default async function InvoicePage({ params }: PageProps<'/invoices/[id]'>) {
  if (!can(await getMe(), 'billing')) return <NoAccess />
  const { id } = await params
  const [{ data: inv }, { data: clients }] = await Promise.all([api<One<Invoice>>(`/invoices/${id}`), api<Paged<Client>>('/clients', { query: { perPage: 100 } })])
  const editable = inv.status === 'draft' || inv.status === 'open'
  const today = new Date().toISOString().slice(0, 10)
  const remindedRecently = isWithin(inv.lastRemindedAt, 86_400_000)

  return (
    <>
      <PageHeader
        back={{ href: '/invoices', label: 'Invoices' }}
        title={inv.reference}
        description={
          <span className="flex flex-wrap items-center gap-2">
            <StatusBadge status={inv.displayStatus} />
            {inv.client ? (
              <Link className="text-navy underline" href={`/clients/${inv.client.id}`}>
                {inv.client.name}
              </Link>
            ) : null}
            · {money(inv.amount, inv.currency)}
          </span>
        }
        actions={
          <>
            {inv.status === 'draft' ? (
              <ActionButton size="md" variant="primary" action={sendInvoice.bind(null, inv.id)} confirm={{ title: 'Send this invoice?', body: `It becomes open and is emailed to ${inv.client?.billing_email} with a pay link. The amount can no longer change.` }} confirmLabel="Send invoice">
                Send invoice
              </ActionButton>
            ) : null}
            {inv.status === 'open' ? (
              <>
                <ActionButton size="md" action={remindInvoice.bind(null, inv.id)} confirm={{ title: 'Send a reminder?', body: remindedRecently ? 'A reminder already went out in the last 24 hours, so this will be refused.' : `Emails ${inv.client?.billing_email} again with the pay link.` }} confirmLabel="Send reminder">
                  Send reminder
                </ActionButton>
                <ActionButton
                  size="md"
                  variant="primary"
                  action={markPaid.bind(null, inv.id)}
                  confirm={{ title: 'Record a payment', body: `Use this for bank transfers and cheques. ${money(inv.amountDue, inv.currency)} is due.` }}
                  confirmLabel="Record payment"
                  fields={
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="label" htmlFor="mp-amount">
                          Amount ({inv.currency})
                        </label>
                        <input id="mp-amount" name="amount" type="number" min="0.01" step="0.01" max={inv.amountDue} defaultValue={inv.amountDue} className="field tabular-nums" />
                      </div>
                      <div>
                        <label className="label" htmlFor="mp-method">
                          Method
                        </label>
                        <select id="mp-method" name="method" className="field" defaultValue="Bank transfer">
                          <option>Bank transfer</option>
                          <option>Cheque</option>
                          <option>Cash</option>
                          <option>POS</option>
                          <option>Other</option>
                        </select>
                      </div>
                      <div>
                        <label className="label" htmlFor="mp-date">
                          Date received
                        </label>
                        <input id="mp-date" name="paid_at" type="date" max={today} defaultValue={today} className="field" />
                      </div>
                      <div>
                        <label className="label" htmlFor="mp-note">
                          Note (e.g. bank reference)
                        </label>
                        <input id="mp-note" name="note" maxLength={255} className="field" />
                      </div>
                    </div>
                  }
                >
                  Record payment
                </ActionButton>
              </>
            ) : null}
            {editable && inv.amountPaid === 0 ? (
              <ActionButton
                size="md"
                variant="danger"
                action={voidInvoice.bind(null, inv.id)}
                confirm={{ title: `Void ${inv.reference}?`, body: 'The pay link stops working. This cannot be undone; create a new invoice if needed.' }}
                confirmLabel="Void invoice"
                fields={
                  <div>
                    <label className="label" htmlFor="void-reason">
                      Reason
                    </label>
                    <input id="void-reason" name="reason" className="field" maxLength={255} required />
                  </div>
                }
              >
                Void
              </ActionButton>
            ) : null}
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[1fr_1.3fr]">
        <div className="grid content-start gap-6">
          <Section
            title="Summary"
            actions={
              inv.status === 'open' ? (
                <span className="flex gap-2">
                  <CopyLink value={inv.payLink} />
                  <a className="btn btn-secondary btn-sm" href={inv.payLink} target="_blank" rel="noreferrer">
                    Open <ExternalLink className="size-4" aria-hidden />
                  </a>
                </span>
              ) : null
            }
          >
            <Details
              items={[
                ['Description', inv.description],
                ['Amount', money(inv.amount, inv.currency)],
                ['Paid', money(inv.amountPaid, inv.currency)],
                ['Due', <strong key="d">{money(inv.amountDue, inv.currency)}</strong>],
                ['Issued', date(inv.issuedAt)],
                ['Due date', <span key="dd" className={inv.status === 'open' && inv.dueAt < today ? 'font-semibold text-alert' : ''}>{date(inv.dueAt)}</span>],
                ['Pay link expires', inv.payBy ? date(inv.payBy) : 'Never'],
                ['Sent', inv.sentAt ? dateTime(inv.sentAt) : 'Not yet'],
                ['Last reminder', inv.lastRemindedAt ? dateTime(inv.lastRemindedAt) : '—'],
                ...(inv.paidAt ? ([['Paid in full', dateTime(inv.paidAt)]] as [string, string][]) : []),
                ...(inv.void_reason ? ([['Void reason', inv.void_reason]] as [string, string][]) : [])
              ]}
            />
          </Section>
          <Section title="Payments">{inv.payments?.length ? <PaymentsTable payments={inv.payments} /> : <Empty title="No payments yet" />}</Section>
        </div>
        {editable ? (
          <Section title={inv.status === 'draft' ? 'Edit draft' : 'Edit (amount is fixed once sent)'}>
            <InvoiceForm invoice={inv} clients={clients} />
          </Section>
        ) : null}
      </div>
    </>
  )
}
