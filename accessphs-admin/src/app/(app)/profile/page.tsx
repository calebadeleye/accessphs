import type { Metadata } from 'next'
import Link from 'next/link'
import { ShieldCheck } from 'lucide-react'
import { getMe } from '@/lib/session'
import { dateTime, titleCase } from '@/lib/format'
import { Details, PageHeader, Section } from '@/components/ui/Page'
import { Field, Form, Submit } from '@/components/ui/Form'
import { changePassword, updateProfile } from './actions'

export const metadata: Metadata = { title: 'Your profile' }

export default async function ProfilePage() {
  const me = await getMe()
  return (
    <>
      <PageHeader
        title="Your profile"
        actions={
          <Link className="btn btn-secondary" href="/security">
            <ShieldCheck className="size-4" aria-hidden /> {me.twoFactorEnabled ? 'Two-factor: on' : 'Set up two-factor sign-in'}
          </Link>
        }
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="grid content-start gap-6">
          <Section title="Account">
            <Details
              items={[
                ['Email', me.email],
                ['Role', titleCase(me.role)],
                ['Access', me.areas.includes('*') ? 'Everything' : me.areas.map(titleCase).join(', ')],
                ['Last sign-in', me.lastLoginAt ? dateTime(me.lastLoginAt) : '—'],
                ['Two-factor sign-in', me.twoFactorEnabled ? 'On' : me.twoFactorRequired ? 'Required, not set up' : 'Off']
              ]}
            />
          </Section>
          <Section title="Details">
            <Form action={updateProfile} className="grid gap-4 p-5">
              <Field name="name" label="Full name">
                <input className="field" defaultValue={me.name} autoComplete="name" required />
              </Field>
              <Field name="phone" label="Phone">
                <input className="field" type="tel" defaultValue={me.phone ?? ''} autoComplete="tel" />
              </Field>
              <div>
                <Submit>Save</Submit>
              </div>
            </Form>
          </Section>
        </div>
        <Section title="Change password">
          <Form action={changePassword} className="grid gap-4 p-5" resetOnSuccess>
            <input type="text" name="username" autoComplete="username" defaultValue={me.email} hidden readOnly />
            <Field name="current_password" label="Current password">
              <input className="field" type="password" autoComplete="current-password" required />
            </Field>
            <Field name="password" label="New password" hint="At least 10 characters with upper and lower case letters and a number. Passwords found in public breaches are refused.">
              <input className="field" type="password" autoComplete="new-password" minLength={10} required />
            </Field>
            <Field name="password_confirmation" label="Repeat new password">
              <input className="field" type="password" autoComplete="new-password" minLength={10} required />
            </Field>
            <div>
              <Submit>Change password</Submit>
            </div>
          </Form>
        </Section>
      </div>
    </>
  )
}
