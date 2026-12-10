import { Field, Form, Submit } from '@/components/ui/Form'
import type { Resource } from '@/lib/types'
import { saveResource } from './actions'

export function ResourceForm({ resource }: { resource?: Resource }) {
  return (
    <Form action={saveResource.bind(null, resource?.id ?? null)} className="grid gap-5 p-5 sm:grid-cols-2">
      <Field name="title" label="Title" className="sm:col-span-2">
        <input className="field" defaultValue={resource?.title} maxLength={200} required />
      </Field>
      <Field name="slug" label="URL slug">
        <input className="field" defaultValue={resource?.slug} pattern="[a-z0-9-]+" required />
      </Field>
      <Field name="type" label="Type" hint="e.g. Brochure, Case study, Guide">
        <input className="field" defaultValue={resource?.type ?? 'Brochure'} required />
      </Field>
      <Field name="access" label="Access">
        <select className="field" defaultValue={resource?.access ?? 'GATED'}>
          <option value="GATED">Gated: visitors leave their details first (creates a lead)</option>
          <option value="OPEN">Open: anyone can download</option>
        </select>
      </Field>
      <Field name="summary" label="Summary" className="sm:col-span-2">
        <textarea className="field" rows={3} maxLength={1000} defaultValue={resource?.summary} required />
      </Field>
      <Field name="file" label={resource?.file_path ? 'Replace file' : 'File'} hint="PDF, Word, Excel, PowerPoint, ZIP or image, up to 50 MB.">
        <input className="field" type="file" accept=".pdf,.docx,.xlsx,.pptx,.zip,.png,.jpg" />
      </Field>
      <Field name="file_url" label="…or link to a file" hint="Used only when no file is uploaded.">
        <input className="field" type="url" defaultValue={resource?.file_url ?? ''} />
      </Field>
      <label className="flex items-center gap-2 text-sm font-medium sm:col-span-2">
        <input type="checkbox" name="published" defaultChecked={resource?.published ?? true} className="size-4 accent-navy" /> Show on website
      </label>
      <div className="sm:col-span-2">
        <Submit pendingText="Uploading…">{resource ? 'Save resource' : 'Create resource'}</Submit>
      </div>
    </Form>
  )
}
