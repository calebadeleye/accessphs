import { Field, Form, Submit } from '@/components/ui/Form'
import type { Client, Invoice } from '@/lib/types'
import { saveInvoice } from './actions'

export function InvoiceForm({ invoice, clients, clientId }: { invoice?: Invoice; clients: Client[]; clientId?: string }) {
  // Once sent, the amount, client and currency are fixed (the API enforces this too).
  const locked = invoice ? invoice.status !== 'draft' : false
  const today = new Date().toISOString().slice(0, 10)
  return (
    <Form action={saveInvoice.bind(null, invoice?.id ?? null)} className="grid gap-5 p-5 sm:grid-cols-2">
      <Field name="client_id" label="Client" hint={clients.length ? undefined : 'Add a client first.'}>
        <select className="field" defaultValue={invoice?.client_id ?? clientId ?? ''} disabled={locked} required>
          <option value="" disabled>
            Choose a client
          </option>
          {clients.map(c => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </Field>
      <Field name="description" label="Description" hint="Shown to the client, e.g. “AccessEMR subscription, Q1 2027”.">
        <input className="field" defaultValue={invoice?.description} maxLength={255} required />
      </Field>
      <Field name="currency" label="Currency">
        <select className="field" defaultValue={invoice?.currency ?? 'NGN'} disabled={locked}>
          {['NGN', 'USD', 'GHS', 'KES', 'ZAR'].map(c => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </Field>
      <Field name="amount" label="Amount">
        <input className="field tabular-nums" type="number" min="1" step="0.01" defaultValue={invoice?.amount} disabled={locked} required />
      </Field>
      <Field name="issued_at" label="Issue date">
        <input className="field" type="date" defaultValue={invoice?.issuedAt ?? today} />
      </Field>
      <Field name="due_at" label="Due date">
        <input className="field" type="date" defaultValue={invoice?.dueAt} required />
      </Field>
      <Field name="pay_by" label="Pay link expires (optional)" hint="After this the client sees “expired” and must ask for a new link. Defaults to 30 days after the due date.">
        <input className="field" type="date" defaultValue={invoice?.payBy ?? ''} />
      </Field>
      <div className="sm:col-span-2">
        <Submit>{invoice ? 'Save invoice' : 'Create draft'}</Submit>
      </div>
    </Form>
  )
}
