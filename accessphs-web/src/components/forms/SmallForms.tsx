'use client'

import { useState } from 'react'
import { CheckCircle2, FileUp, Paperclip } from 'lucide-react'
import { applyForJob, requestResource, submitTestimonial } from '@/lib/actions'
import { Button } from '@/components/ui/Button'
import { useFormAction } from './useFormAction'
import { Checkbox, Field, FormError, Honeypot, Input, Select, Textarea } from './Field'

function Success({ title, body }: { title: string; body: string }) {
  return (
    <div role="status" className="glass rounded-[var(--radius-card)] p-7 sm:p-9">
      <CheckCircle2 className="size-9 text-ok" aria-hidden />
      <h3 className="mt-4 text-2xl font-bold">{title}</h3>
      <p className="mt-2 text-muted">{body}</p>
    </div>
  )
}

export function JobApplyForm({ jobId, role }: { jobId: string; role: string }) {
  const { state, onSubmit, formAction, pending } = useFormAction(applyForJob)
  const [file, setFile] = useState<File | null>(null)
  const fe = state && !state.ok ? state.fieldErrors ?? {} : {}

  if (state?.ok)
    return (
      <Success
        title="Application received"
        body={`Thanks for applying for ${role}. We’ve emailed you a confirmation${state.reference ? ` (reference ${state.reference})` : ''}. We review every application and reply within ten working days.`}
      />
    )

  return (
    <form action={formAction} onSubmit={onSubmit} noValidate className="glass relative grid gap-5 rounded-[var(--radius-card)] p-6 sm:grid-cols-2 sm:p-8">
      <Honeypot />
      <input type="hidden" name="jobId" value={jobId} />
      <Field label="Full name" name="name" error={fe.name}>
        <Input name="name" autoComplete="name" error={fe.name} />
      </Field>
      <Field label="Email" name="email" error={fe.email}>
        <Input name="email" type="email" inputMode="email" autoComplete="email" error={fe.email} />
      </Field>
      <Field label="Phone" name="phone" optional>
        <Input name="phone" type="tel" autoComplete="tel" />
      </Field>
      <Field label="LinkedIn or portfolio" name="linkedin" optional>
        <Input name="linkedin" type="url" inputMode="url" placeholder="https://" />
      </Field>
      <div className="sm:col-span-2">
        <Field label="CV" name="cv" error={fe.cv} hint="PDF or Word, up to 5 MB">
          <label
            className={`flex min-h-24 cursor-pointer items-center gap-4 rounded-2xl border-2 border-dashed px-5 py-4 transition-colors hover:border-ink/40 ${
              fe.cv ? 'border-alert' : 'border-line'
            }`}
          >
            {file ? <Paperclip className="size-6 shrink-0" aria-hidden /> : <FileUp className="size-6 shrink-0 text-muted" aria-hidden />}
            <span className="min-w-0">
              <span className="block truncate font-semibold">{file ? file.name : 'Choose a file'}</span>
              <span className="text-sm text-muted">{file ? `${(file.size / 1024 / 1024).toFixed(1)} MB · ready to upload` : 'or drag it here'}</span>
            </span>
            <input
              id="cv"
              name="cv"
              type="file"
              accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              className="sr-only"
              aria-invalid={fe.cv ? true : undefined}
              aria-describedby={fe.cv ? 'cv-error' : 'cv-hint'}
              onChange={e => setFile(e.target.files?.[0] ?? null)}
            />
          </label>
        </Field>
      </div>
      <div className="sm:col-span-2">
        <Field label="Why this role?" name="coverLetter" optional>
          <Textarea name="coverLetter" rows={4} />
        </Field>
      </div>
      <div className="sm:col-span-2">
        <Checkbox name="consent" error={fe.consent}>
          I agree that Access PHS may process my application data for recruitment, as described in the{' '}
          <a href="/privacy" className="font-semibold text-ink underline">privacy notice</a>.
        </Checkbox>
      </div>
      <div className="space-y-4 sm:col-span-2">
        <FormError message={state && !state.ok ? state.message : undefined} />
        <Button type="submit" disabled={pending} aria-busy={pending}>
          {pending ? 'Uploading your application…' : 'Submit application'}
        </Button>
      </div>
    </form>
  )
}

export function TestimonialForm() {
  const { state, onSubmit, formAction, pending } = useFormAction(submitTestimonial)
  const fe = state && !state.ok ? state.fieldErrors ?? {} : {}
  if (state?.ok)
    return <Success title="Thank you for sharing" body="Our team reviews every story before it’s published. We’ll email you if we have any questions." />
  return (
    <form action={formAction} onSubmit={onSubmit} noValidate className="glass relative grid gap-5 rounded-[var(--radius-card)] p-6 sm:grid-cols-2 sm:p-8">
      <Honeypot />
      <Field label="Your name" name="t-name" error={fe.name}>
        <Input name="name" id="t-name" autoComplete="name" error={fe.name} />
      </Field>
      <Field label="Email (not published)" name="t-email" error={fe.email}>
        <Input name="email" id="t-email" type="email" autoComplete="email" error={fe.email} />
      </Field>
      <Field label="I am a" name="audience">
        <Select name="audience" placeholder="Choose one" options={['HEALTHCARE', 'PATIENT']} defaultValue="HEALTHCARE" />
      </Field>
      <Field label="Facility and role" name="organisation" optional>
        <Input name="organisation" placeholder="e.g. Medical Director, Grace Specialist Hospital" />
      </Field>
      <div className="sm:col-span-2">
        <Field label="Your experience" name="quote" error={fe.quote}>
          <Textarea name="quote" rows={4} error={fe.quote} />
        </Field>
      </div>
      <div className="sm:col-span-2">
        <Checkbox name="consent" error={fe.consent}>
          Access PHS may publish my name, role and words on its website.
        </Checkbox>
      </div>
      <div className="space-y-4 sm:col-span-2">
        <FormError message={state && !state.ok ? state.message : undefined} />
        <Button type="submit" disabled={pending}>
          {pending ? 'Sending…' : 'Share my experience'}
        </Button>
      </div>
    </form>
  )
}

export function ResourceForm({ resourceId }: { resourceId: string }) {
  const { state, onSubmit, formAction, pending } = useFormAction(requestResource)
  const fe = state && !state.ok ? state.fieldErrors ?? {} : {}
  if (state?.ok)
    return (
      <p role="status" className="flex items-center gap-2 font-medium text-ok">
        <CheckCircle2 className="size-5" aria-hidden /> {state.message}
      </p>
    )
  return (
    <form action={formAction} onSubmit={onSubmit} noValidate className="relative flex flex-col gap-3 sm:flex-row sm:items-start">
      <Honeypot />
      <input type="hidden" name="resourceId" value={resourceId} />
      <div className="flex-1">
        <label htmlFor={`email-${resourceId}`} className="sr-only">
          Work email
        </label>
        <Input name="email" id={`email-${resourceId}`} type="email" placeholder="Work email" error={fe.email} />
        {fe.email ? <p className="mt-1.5 text-sm font-medium text-alert">{fe.email}</p> : null}
      </div>
      <Button type="submit" variant="secondary" disabled={pending}>
        {pending ? 'Sending…' : 'Email me the guide'}
      </Button>
    </form>
  )
}
