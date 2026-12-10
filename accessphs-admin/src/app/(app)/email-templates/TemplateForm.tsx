import { Field, Form, Submit } from '@/components/ui/Form'
import type { EmailTemplate } from '@/lib/types'
import { saveTemplate } from './actions'

export function TemplateForm({ t }: { t?: EmailTemplate }) {
  return (
    <Form action={saveTemplate.bind(null, t?.id ?? null)} className="grid gap-5 p-5">
      <Field name="name" label="Template name">
        <input className="field" defaultValue={t?.name} maxLength={80} required />
      </Field>
      <Field name="subject" label="Subject line">
        <input className="field" defaultValue={t?.subject} maxLength={150} required />
      </Field>
      <Field name="preheader" label="Preview text (optional)">
        <input className="field" defaultValue={t?.preheader ?? ''} maxLength={150} />
      </Field>
      <Field name="body" label="Message" hint="Markdown with merge tags: {{first_name|there}}, {{name}}, {{organisation}}. The Access PHS header and unsubscribe footer are added automatically.">
        <textarea className="field min-h-80 font-mono text-sm" defaultValue={t?.body ?? '## Hello {{first_name|there}},\n\n'} maxLength={50000} required />
      </Field>
      <div>
        <Submit>{t ? 'Save template' : 'Create template'}</Submit>
      </div>
    </Form>
  )
}
