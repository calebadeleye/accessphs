import { Field, Form, Submit } from '@/components/ui/Form'
import { toDateInput } from '@/lib/format'
import type { Career } from '@/lib/types'
import { saveCareer } from './actions'

export function CareerForm({ career }: { career?: Career }) {
  return (
    <Form action={saveCareer.bind(null, career?.id ?? null)} className="grid gap-5 p-5 sm:grid-cols-2">
      <Field name="role" label="Role title">
        <input className="field" defaultValue={career?.role} required />
      </Field>
      <Field name="slug" label="URL slug">
        <input className="field" defaultValue={career?.slug} pattern="[a-z0-9-]+" required />
      </Field>
      <Field name="department" label="Department">
        <input className="field" defaultValue={career?.department} required />
      </Field>
      <Field name="location" label="Location">
        <input className="field" defaultValue={career?.location ?? 'Lagos, Nigeria'} required />
      </Field>
      <Field name="type" label="Type">
        <input className="field" list="career-types" defaultValue={career?.type ?? 'Full-time'} required />
      </Field>
      <datalist id="career-types">
        <option value="Full-time" />
        <option value="Part-time" />
        <option value="Contract" />
        <option value="Internship" />
      </datalist>
      <Field name="status" label="Status">
        <select className="field" defaultValue={career?.status ?? 'OPEN'}>
          <option value="OPEN">Open: accepting applications</option>
          <option value="CLOSED">Closed</option>
        </select>
      </Field>
      <Field name="description" label="Description" className="sm:col-span-2">
        <textarea className="field" rows={6} defaultValue={career?.description} required />
      </Field>
      <Field name="requirements" label="Requirements" hint="One per line." className="sm:col-span-2">
        <textarea className="field" rows={5} defaultValue={career?.requirements.join('\n')} />
      </Field>
      <Field name="closes_at" label="Closing date (optional)">
        <input className="field" type="date" defaultValue={toDateInput(career?.closes_at)} />
      </Field>
      <Field name="max_applications" label="Application cap (optional)" hint="The role closes itself when reached.">
        <input className="field" type="number" min={1} defaultValue={career?.max_applications ?? ''} />
      </Field>
      <div className="sm:col-span-2">
        <Submit>{career ? 'Save role' : 'Post role'}</Submit>
      </div>
    </Form>
  )
}
