'use client'

import { useEffect, useRef } from 'react'
import { CalendarCheck2, CheckCircle2, Mail, PhoneCall } from 'lucide-react'
import { submitEnquiry } from '@/lib/actions'
import { demoOptionFor, demoOptions, site } from '@/lib/site'
import { Button } from '@/components/ui/Button'
import { useFormAction } from './useFormAction'
import { Checkbox, Field, FormError, Honeypot, Input, Select, Textarea } from './Field'

const facilityTypes = ['Hospital', 'Clinic', 'Diagnostic lab', 'Pharmacy', 'Hospital group', 'Government or NGO programme', 'Other']

export function ContactForm({ defaultInterest = '' }: { defaultInterest?: string }) {
  const { state, onSubmit, formAction, pending } = useFormAction(submitEnquiry)
  const successRef = useRef<HTMLDivElement>(null)
  const interestRef = useRef<HTMLSelectElement>(null)

  // "Book a demo" links from product pages carry ?interest=<product>; pick the matching option.
  useEffect(() => {
    const el = interestRef.current
    if (!el || defaultInterest || el.value) return
    const choice = demoOptionFor(new URLSearchParams(window.location.search).get('interest') ?? '')
    if (choice) el.value = choice
  }, [defaultInterest])
  const fe = state && !state.ok ? state.fieldErrors ?? {} : {}

  useEffect(() => {
    if (state?.ok) successRef.current?.focus()
  }, [state])

  // Explicit success state that says what happens next (audit §3), not just a button animation.
  if (state?.ok) {
    return (
      <div ref={successRef} tabIndex={-1} role="status" className="glass rounded-[var(--radius-card)] p-7 outline-none sm:p-10">
        <CheckCircle2 className="size-10 text-ok" aria-hidden />
        <h2 className="mt-5 text-3xl font-normal">Thanks, your enquiry is in.</h2>
        {state.reference ? (
          <p className="mt-2 text-sm text-muted">
            Reference <span className="font-mono font-semibold text-ink">{state.reference}</span>
          </p>
        ) : null}
        <ol className="mt-7 space-y-5">
          {[
            { icon: Mail, title: 'Check your inbox', body: 'We’ve sent a confirmation to the email you gave us. If it’s not there in a few minutes, check spam.' },
            { icon: PhoneCall, title: `We reply ${site.responseTime}`, body: 'A member of our team will reach out to understand your facility and goals.' },
            { icon: CalendarCheck2, title: 'Book your 30-minute demo', body: 'We’ll show you a working system on realistic data, focused on the modules you chose.' }
          ].map(({ icon: I, title, body }) => (
            <li key={title} className="flex gap-4">
              <span className="glass-strong inline-flex size-10 shrink-0 items-center justify-center rounded-full">
                <I className="size-4.5" aria-hidden />
              </span>
              <span>
                <span className="block font-semibold">{title}</span>
                <span className="mt-0.5 block text-[0.95rem] text-muted">{body}</span>
              </span>
            </li>
          ))}
        </ol>
        <p className="mt-8 text-sm text-muted">
          Urgent? Call or WhatsApp{' '}
          <a href={site.phoneHref} className="font-semibold text-ink underline">
            {site.phone}
          </a>
          .
        </p>
      </div>
    )
  }

  return (
    <form action={formAction} onSubmit={onSubmit} noValidate className="glass relative grid gap-5 rounded-[var(--radius-card)] p-6 sm:grid-cols-2 sm:p-9">
      <Honeypot />
      <Field label="Your name" name="name" error={fe.name}>
        <Input name="name" autoComplete="name" required error={fe.name} />
      </Field>
      <Field label="Work email" name="email" error={fe.email}>
        <Input name="email" type="email" inputMode="email" autoComplete="email" required error={fe.email} />
      </Field>
      <Field label="Facility or organisation" name="organisation" error={fe.organisation}>
        <Input name="organisation" autoComplete="organization" required error={fe.organisation} />
      </Field>
      <Field label="Phone or WhatsApp" name="phone" optional>
        <Input name="phone" type="tel" inputMode="tel" autoComplete="tel" />
      </Field>
      <Field label="I’d like a demo of" name="interest" error={fe.interest}>
        <Select ref={interestRef} name="interest" placeholder="Choose one" options={[...demoOptions]} defaultValue={demoOptionFor(defaultInterest)} required error={fe.interest} />
      </Field>
      <Field label="Type of facility" name="facilityType" optional>
        <Select name="facilityType" placeholder="Choose one" options={facilityTypes} />
      </Field>
      <div className="sm:col-span-2">
        <Field label="What would you like to achieve?" name="message" optional hint="For example: number of beds, current system, go-live date.">
          <Textarea name="message" rows={4} hint="For example: number of beds, current system, go-live date." />
        </Field>
      </div>
      <div className="sm:col-span-2">
        <Checkbox name="consent" error={fe.consent}>
          I agree that Access PHS may store and use these details to respond to my enquiry, as described in the{' '}
          <a href="/privacy" className="font-semibold text-ink underline">
            privacy notice
          </a>
          .
        </Checkbox>
      </div>
      <div className="sm:col-span-2">
        <Checkbox name="marketing_opt_in">Also send me occasional product news and event invitations by email. (Optional. Every email has an unsubscribe link.)</Checkbox>
      </div>
      <div className="flex flex-col gap-4 sm:col-span-2">
        <FormError message={state && !state.ok ? state.message : undefined} />
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Button type="submit" disabled={pending} aria-busy={pending}>
            {pending ? 'Sending your enquiry…' : 'Send enquiry'}
          </Button>
          <p className="text-sm text-muted">We reply {site.responseTime}.</p>
        </div>
      </div>
    </form>
  )
}
