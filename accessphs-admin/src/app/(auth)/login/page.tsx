import type { Metadata } from 'next'
import Link from 'next/link'
import { Field, Form, Submit } from '@/components/ui/Form'
import { login } from '../actions'

export const metadata: Metadata = { title: 'Sign in' }

export default async function LoginPage({ searchParams }: PageProps<'/login'>) {
  const sp = await searchParams
  const notice = sp.expired ? 'Your session ended. Please sign in again.' : sp.set ? 'Password set. You can sign in now.' : null
  return (
    <>
      <h2 className="text-3xl font-bold">Sign in</h2>
      <p className="mt-2 text-muted">Use your Access PHS staff account.</p>
      {notice ? <p className="mt-6 rounded-xl bg-info-wash px-3 py-2.5 text-sm font-medium text-navy">{notice}</p> : null}
      <Form action={login} className="mt-8 grid gap-5" showSuccess={false}>
        <input type="hidden" name="next" value={typeof sp.next === 'string' ? sp.next : '/'} />
        <Field name="email" label="Work email">
          <input className="field" type="email" autoComplete="username" required autoFocus />
        </Field>
        <Field name="password" label="Password">
          <input className="field" type="password" autoComplete="current-password" required />
        </Field>
        <Submit className="btn btn-primary w-full" pendingText="Signing in…">
          Sign in
        </Submit>
      </Form>
      <Link href="/forgot-password" className="mt-6 inline-block text-sm font-semibold text-navy underline underline-offset-4">
        Forgot your password?
      </Link>
    </>
  )
}
