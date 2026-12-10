import { Field, Form, Submit } from '@/components/ui/Form'
import { setPassword } from '@/app/(auth)/actions'

/** Shared by /accept-invite and /reset-password (the API treats both the same way). */
export function SetPasswordForm({ token, email, cta }: { token: string; email: string; cta: string }) {
  if (!token || !email) {
    return <p className="mt-6 rounded-xl bg-alert-wash px-3 py-2.5 text-sm font-medium text-alert">This link is incomplete. Open it again from your email.</p>
  }
  return (
    <Form action={setPassword} className="mt-8 grid gap-5">
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="email" value={email} />
      <p className="text-sm text-muted">
        Account: <strong className="text-ink">{email}</strong>
      </p>
      <Field name="password" label="New password" hint="At least 10 characters, with upper and lower case letters and a number.">
        <input className="field" type="password" autoComplete="new-password" required minLength={10} autoFocus />
      </Field>
      <Field name="password_confirmation" label="Repeat password">
        <input className="field" type="password" autoComplete="new-password" required />
      </Field>
      <Submit className="btn btn-primary w-full" pendingText="Saving…">
        {cta}
      </Submit>
    </Form>
  )
}
