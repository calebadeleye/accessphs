import type { Metadata } from 'next'
import Link from 'next/link'
import { Field, Form, Submit } from '@/components/ui/Form'
import { forgotPassword } from '../actions'

export const metadata: Metadata = { title: 'Reset password' }

export default function ForgotPasswordPage() {
  return (
    <>
      <h2 className="text-3xl font-bold">Reset your password</h2>
      <p className="mt-2 text-muted">We&apos;ll email you a link to set a new one.</p>
      <Form action={forgotPassword} className="mt-8 grid gap-5">
        <Field name="email" label="Work email">
          <input className="field" type="email" autoComplete="username" required autoFocus />
        </Field>
        <Submit className="btn btn-primary w-full" pendingText="Sending…">
          Send reset link
        </Submit>
      </Form>
      <Link href="/login" className="mt-6 inline-block text-sm font-semibold text-navy underline underline-offset-4">
        Back to sign in
      </Link>
    </>
  )
}
