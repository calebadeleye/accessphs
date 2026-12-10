import type { Metadata } from 'next'
import Link from 'next/link'
import { Field, Form, Submit } from '@/components/ui/Form'
import { verifyTwoFactor } from '../../actions'

export const metadata: Metadata = { title: 'Two-factor sign-in' }

export default async function VerifyPage({ searchParams }: PageProps<'/login/verify'>) {
  const sp = await searchParams
  const next = typeof sp.next === 'string' ? sp.next : '/'
  const recovery = sp.recovery === '1'
  const swap = `/login/verify?next=${encodeURIComponent(next)}${recovery ? '' : '&recovery=1'}`
  return (
    <>
      <h2 className="text-3xl font-bold">Check your authenticator</h2>
      <p className="mt-2 text-muted">
        {recovery ? 'Enter one of the recovery codes you saved when you set up two-factor sign-in. Each code works once.' : 'Enter the 6-digit code from your authenticator app for Access PHS.'}
      </p>
      <Form action={verifyTwoFactor} className="mt-8 grid gap-5" showSuccess={false}>
        <input type="hidden" name="next" value={next} />
        {recovery ? (
          <Field name="recovery_code" label="Recovery code">
            <input className="field font-mono uppercase tracking-widest" autoComplete="off" autoCapitalize="characters" spellCheck={false} placeholder="XXXX-XXXX" required autoFocus />
          </Field>
        ) : (
          <Field name="code" label="6-digit code">
            <input className="field text-center font-mono text-2xl tracking-[0.5em]" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,7}" maxLength={7} required autoFocus />
          </Field>
        )}
        <Submit className="btn btn-primary w-full" pendingText="Checking…">
          Verify and sign in
        </Submit>
      </Form>
      <div className="mt-6 flex flex-wrap justify-between gap-3 text-sm font-semibold">
        <Link href={swap} className="text-navy underline underline-offset-4">
          {recovery ? 'Use my authenticator app instead' : 'Lost your phone? Use a recovery code'}
        </Link>
        <Link href="/login" className="text-muted underline underline-offset-4">
          Start again
        </Link>
      </div>
    </>
  )
}
