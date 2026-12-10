'use client'

import { startTransition, useActionState, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Check, Copy, Download, KeyRound, Loader2, ShieldCheck } from 'lucide-react'
import { confirmTwoFactor, disableTwoFactor, finishSetup, regenerateCodes, startTwoFactor, type SecurityState } from './actions'

function Message({ state }: { state: SecurityState }) {
  if (!state?.message && !state?.fieldErrors) return null
  const text = state.fieldErrors ? Object.values(state.fieldErrors)[0] : state.message
  return (
    <p role={state.ok ? 'status' : 'alert'} className={`rounded-xl px-3 py-2.5 text-sm font-medium ${state.ok ? 'bg-ok-wash text-ok' : 'bg-alert-wash text-alert'}`}>
      {text}
    </p>
  )
}

function RecoveryCodes({ codes, onDone }: { codes: string[]; onDone: () => void }) {
  const [copied, setCopied] = useState(false)
  const text = `Access PHS back office: two-factor recovery codes\nEach code works once.\n\n${codes.join('\n')}\n`
  return (
    <div className="grid gap-4">
      <div className="rounded-xl border border-gold/60 bg-gold-wash p-4 text-sm text-gold-ink">
        <strong>Save these recovery codes now.</strong> They are shown only once. If you lose your phone, each code lets you sign in one time. Keep them somewhere safe, such as a password manager.
      </div>
      <ul className="grid grid-cols-2 gap-2 rounded-xl border border-line p-4 font-mono text-sm sm:grid-cols-4">
        {codes.map(c => (
          <li key={c}>{c}</li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={async () => {
            await navigator.clipboard.writeText(text)
            setCopied(true)
          }}
        >
          {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />} {copied ? 'Copied' : 'Copy'}
        </button>
        <a className="btn btn-secondary btn-sm" href={`data:text/plain;charset=utf-8,${encodeURIComponent(text)}`} download="access-phs-recovery-codes.txt">
          <Download className="size-4" aria-hidden /> Download
        </a>
        <button type="button" className="btn btn-primary btn-sm" onClick={onDone}>
          I’ve saved them
        </button>
      </div>
    </div>
  )
}

function PasswordForm({ action, label, danger }: { action: (prev: SecurityState, fd: FormData) => Promise<SecurityState>; label: string; danger?: boolean }) {
  const [state, dispatch, pending] = useActionState(action, null)
  const [dismissedAt, setDismissedAt] = useState(0)
  const router = useRouter()
  if (state?.ok && state.recoveryCodes && state.at > dismissedAt) {
    return (
      <RecoveryCodes
        codes={state.recoveryCodes}
        onDone={() => {
          setDismissedAt(state.at)
          router.refresh()
        }}
      />
    )
  }
  return (
    <form
      action={dispatch}
      onSubmit={e => {
        e.preventDefault()
        const fd = new FormData(e.currentTarget)
        startTransition(() => dispatch(fd))
      }}
      className="grid gap-3"
    >
      <div>
        <label className="label" htmlFor={`pw-${label}`}>
          Confirm with your password
        </label>
        <input id={`pw-${label}`} name="current_password" type="password" autoComplete="current-password" className="field" required />
      </div>
      <Message state={state} />
      <div>
        <button className={`btn ${danger ? 'btn-danger' : 'btn-secondary'} btn-sm`} disabled={pending}>
          {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
          {label}
        </button>
      </div>
    </form>
  )
}

export function TwoFactorPanel({ enabled, required }: { enabled: boolean; required: boolean }) {
  const [setup, setSetup] = useState<SecurityState>(null)
  const [starting, setStarting] = useState(false)
  const [confirmState, confirm, confirming] = useActionState(confirmTwoFactor, null)
  const [manage, setManage] = useState<'codes' | 'off' | null>(null)
  const [saved, setSaved] = useState(false)
  const router = useRouter()

  if (confirmState?.ok && confirmState.recoveryCodes && !saved) {
    return (
      <RecoveryCodes
        codes={confirmState.recoveryCodes}
        onDone={() => {
          setSaved(true)
          // When setup was required, the rest of the back office is now open.
          if (required) router.push('/')
          else startTransition(() => finishSetup())
        }}
      />
    )
  }

  if (enabled) {
    return (
      <div className="grid gap-5">
        <p className="flex items-center gap-2 font-semibold text-ok">
          <ShieldCheck className="size-5" aria-hidden /> Two-factor sign-in is on.
        </p>
        <p className="text-sm text-muted">Each sign-in asks for a code from your authenticator app. Lost your phone? Use a recovery code, or ask an administrator to reset it.</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setManage(manage === 'codes' ? null : 'codes')}>
            <KeyRound className="size-4" aria-hidden /> New recovery codes
          </button>
          {required ? null : (
            <button type="button" className="btn btn-danger btn-sm" onClick={() => setManage(manage === 'off' ? null : 'off')}>
              Turn off
            </button>
          )}
        </div>
        {manage === 'codes' ? <PasswordForm key="codes" action={regenerateCodes} label="Create new codes" /> : null}
        {manage === 'off' ? <PasswordForm key="off" action={disableTwoFactor} label="Turn off two-factor" danger /> : null}
        {required ? <p className="text-xs text-muted">Your role requires two-factor sign-in, so it can’t be turned off.</p> : null}
      </div>
    )
  }

  if (!setup?.setup) {
    return (
      <div className="grid gap-4">
        <p className="text-sm text-muted">
          Add a second step to signing in: a 6-digit code from an authenticator app on your phone, such as Google Authenticator, Microsoft Authenticator, 1Password or Authy.
        </p>
        <Message state={setup} />
        <div>
          <button
            type="button"
            className="btn btn-primary"
            disabled={starting}
            onClick={async () => {
              setStarting(true)
              setSetup(await startTwoFactor())
              setStarting(false)
            }}
          >
            {starting ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <ShieldCheck className="size-4" aria-hidden />} Set up two-factor sign-in
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="grid gap-6 md:grid-cols-[auto_1fr]">
      {/* SVG generated on our own server from the otpauth URI. */}
      <div className="mx-auto size-48 rounded-xl border border-line bg-white p-2 [&>svg]:size-full" aria-label="QR code for your authenticator app" role="img" dangerouslySetInnerHTML={{ __html: setup.setup.qr }} />
      <div className="grid content-start gap-4">
        <ol className="list-decimal space-y-1 pl-5 text-sm">
          <li>Open your authenticator app and add an account.</li>
          <li>Scan the QR code, or type this key:</li>
        </ol>
        <p className="select-all break-all rounded-lg bg-hover px-3 py-2 font-mono text-sm tracking-wide">{setup.setup.secret}</p>
        <form
          action={confirm}
          onSubmit={e => {
            e.preventDefault()
            const fd = new FormData(e.currentTarget)
            startTransition(() => confirm(fd))
          }}
          className="grid gap-3"
        >
          <div>
            <label className="label" htmlFor="confirm-code">
              3. Enter the 6-digit code it shows
            </label>
            <input id="confirm-code" name="code" className="field max-w-48 text-center font-mono text-xl tracking-[0.4em]" inputMode="numeric" autoComplete="one-time-code" maxLength={7} required />
          </div>
          <Message state={confirmState} />
          <div>
            <button className="btn btn-primary" disabled={confirming}>
              {confirming ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null} Turn on
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
