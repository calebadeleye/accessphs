import type { Metadata } from 'next'
import { can, getMe } from '@/lib/session'
import { NoAccess, PageHeader, Section } from '@/components/ui/Page'
import { Field, Form, Submit } from '@/components/ui/Form'
import { createLead } from '../actions'

export const metadata: Metadata = { title: 'Add lead' }

export default async function NewLeadPage() {
  if (!can(await getMe(), 'leads')) return <NoAccess />
  return (
    <>
      <PageHeader back={{ href: '/leads', label: 'Leads' }} title="Add a lead" description="For enquiries that came by phone, email or at an event. You become the owner." />
      <Section>
        <Form action={createLead} className="grid gap-5 p-5 sm:grid-cols-2">
          <Field name="organisation" label="Organisation">
            <input className="field" required />
          </Field>
          <Field name="name" label="Contact name">
            <input className="field" required />
          </Field>
          <Field name="email" label="Email">
            <input className="field" type="email" required />
          </Field>
          <Field name="phone" label="Phone">
            <input className="field" type="tel" />
          </Field>
          <Field name="interest" label="Interested in">
            <select className="field" required defaultValue="">
              <option value="" disabled>Choose…</option>
              {['Hospital / Clinic (AccessEMR)', 'Laboratory (Access Lab)', 'Pharmacy (in development: early access)', 'Hospital / Clinic and Laboratory', 'Not sure yet'].map(o => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </Field>
          <Field name="facility_type" label="Facility type">
            <input className="field" placeholder="e.g. Hospital, Clinic, Lab" />
          </Field>
          <Field name="source" label="Source">
            <select className="field" defaultValue="phone">
              {['phone', 'email', 'event', 'referral', 'partner', 'other'].map(o => (
                <option key={o} value={o}>
                  {o[0].toUpperCase() + o.slice(1)}
                </option>
              ))}
            </select>
          </Field>
          <Field name="message" label="What they need" className="sm:col-span-2">
            <textarea className="field" rows={5} />
          </Field>
          <div className="sm:col-span-2">
            <Submit>Add lead</Submit>
          </div>
        </Form>
      </Section>
    </>
  )
}
