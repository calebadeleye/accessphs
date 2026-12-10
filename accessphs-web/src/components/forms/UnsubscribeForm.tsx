'use client'

import { useState, useTransition } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { setSubscription } from '@/lib/actions'
import { Button } from '@/components/ui/Button'

const REASONS = ['Too many emails', 'Not relevant to my work', 'I never signed up', 'Other']

export function UnsubscribeForm({ token, email, subscribed: initial }: { token: string; email: string; subscribed: boolean }) {
  const [subscribed, setSubscribed] = useState(initial)
  const [reason, setReason] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const [pending, start] = useTransition()

  const change = (subscribe: boolean) =>
    start(async () => {
      setError(null)
      const r = await setSubscription(token, subscribe, reason)
      if (!r.ok) return setError(r.message ?? 'Something went wrong.')
      setSubscribed(!!r.subscribed)
      setDone(true)
    })

  if (!subscribed) {
    return (
      <div className="mt-8 grid gap-5">
        <p role="status" className="flex items-start gap-3 rounded-2xl bg-white/70 p-5 text-lg">
          <CheckCircle2 className="mt-1 size-6 shrink-0 text-accent" aria-hidden />
          <span>
            <strong>{email}</strong> won’t receive marketing email from Access PHS any more.{done ? ' Thanks for letting us know.' : ''} You’ll still get replies to enquiries and invoices.
          </span>
        </p>
        <p className="text-muted">
          Changed your mind?{' '}
          <button type="button" onClick={() => change(true)} disabled={pending} className="font-semibold text-ink underline underline-offset-4">
            {pending ? 'One moment…' : 'Subscribe again'}
          </button>
        </p>
        {error ? <p role="alert" className="font-medium text-alert">{error}</p> : null}
      </div>
    )
  }

  return (
    <div className="mt-8 grid gap-6">
      {done ? (
        <p role="status" className="flex items-center gap-3 rounded-2xl bg-white/70 p-5 text-lg">
          <CheckCircle2 className="size-6 shrink-0 text-accent" aria-hidden /> You’re subscribed again. Welcome back.
        </p>
      ) : null}
      <p className="text-lg text-muted">
        Stop product news and event invitations to <strong className="text-ink">{email}</strong>?
      </p>
      <fieldset>
        <legend className="mb-3 text-sm font-semibold">Mind telling us why? (optional)</legend>
        <div className="flex flex-wrap gap-2">
          {REASONS.map(r => (
            <label key={r} className={`cursor-pointer rounded-full border px-4 py-2 text-sm has-focus-visible:outline-2 ${reason === r ? 'border-ink bg-ink text-white' : 'border-line bg-white/70 hover:bg-white'}`}>
              <input type="radio" name="reason" value={r} checked={reason === r} onChange={() => setReason(r)} className="sr-only" />
              {r}
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <Button type="button" onClick={() => change(false)} disabled={pending}>
          {pending ? 'Unsubscribing…' : 'Unsubscribe'}
        </Button>
      </div>
      {error ? <p role="alert" className="font-medium text-alert">{error}</p> : null}
    </div>
  )
}
