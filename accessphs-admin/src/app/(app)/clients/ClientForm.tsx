import { Field, Form, Submit } from '@/components/ui/Form'
import type { Client } from '@/lib/types'
import { saveClient } from './actions'

export function ClientForm({ client }: { client?: Client }) {
  return (
    <Form action={saveClient.bind(null, client?.id ?? null)} className="grid gap-5 p-5 sm:grid-cols-2">
      <Field name="name" label="Organisation">
        <input className="field" defaultValue={client?.name} required />
      </Field>
      <Field name="billing_email" label="Billing email" hint="Invoices and reminders go here.">
        <input className="field" type="email" defaultValue={client?.billing_email} required />
      </Field>
      <Field name="contact_name" label="Contact person">
        <input className="field" defaultValue={client?.contact_name ?? ''} />
      </Field>
      <Field name="phone" label="Phone">
        <input className="field" type="tel" defaultValue={client?.phone ?? ''} />
      </Field>
      <Field name="address" label="Address" className="sm:col-span-2">
        <input className="field" defaultValue={client?.address ?? ''} />
      </Field>
      <Field name="notes" label="Internal notes" className="sm:col-span-2">
        <textarea className="field" rows={3} defaultValue={client?.notes ?? ''} />
      </Field>
      <div className="sm:col-span-2">
        <Submit>{client ? 'Save client' : 'Add client'}</Submit>
      </div>
    </Form>
  )
}
