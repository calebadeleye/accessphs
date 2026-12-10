'use client'

import { createContext, startTransition, useActionState, useContext, useEffect, useRef, type FormEvent, type ReactNode } from 'react'
import { CheckCircle2, AlertCircle, Loader2 } from 'lucide-react'
import type { FormState } from '@/lib/types'

type Action = (prev: FormState, fd: FormData) => Promise<FormState>

const Ctx = createContext<{ state: FormState; pending: boolean }>({ state: null, pending: false })
export const useFormCtx = () => useContext(Ctx)

/**
 * A form bound to a server action. Submits through onSubmit so React keeps what was typed when the
 * API rejects it; `action` stays on the element for submissions before hydration.
 * Field errors from the API (422) appear under the matching <Field name>.
 */
export function Form({
  action,
  children,
  className = '',
  onSuccess,
  resetOnSuccess = false,
  showSuccess = true
}: {
  action: Action
  children: ReactNode
  className?: string
  onSuccess?: () => void
  resetOnSuccess?: boolean
  showSuccess?: boolean
}) {
  const [state, dispatch, pending] = useActionState(action, null)
  const ref = useRef<HTMLFormElement>(null)
  const handled = useRef<number | undefined>(undefined)

  useEffect(() => {
    if (state?.ok && state.at !== handled.current) {
      handled.current = state.at
      if (resetOnSuccess) ref.current?.reset()
      onSuccess?.()
    }
  }, [state, onSuccess, resetOnSuccess])

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    startTransition(() => dispatch(fd))
  }

  return (
    <Ctx.Provider value={{ state, pending }}>
      <form ref={ref} action={dispatch} onSubmit={onSubmit} className={className} noValidate>
        {children}
        <FormMessage showSuccess={showSuccess} />
      </form>
    </Ctx.Provider>
  )
}

function FormMessage({ showSuccess }: { showSuccess: boolean }) {
  const { state } = useFormCtx()
  if (!state?.message || (state.ok && !showSuccess)) return null
  return (
    <p
      role={state.ok ? 'status' : 'alert'}
      className={`mt-4 flex items-start gap-2 rounded-xl px-3 py-2.5 text-sm font-medium ${state.ok ? 'bg-ok-wash text-ok' : 'bg-alert-wash text-alert'}`}
    >
      {state.ok ? <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden /> : <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />}
      {state.message}
    </p>
  )
}

/**
 * The client half of <Field>: shows the API's error for `name` and marks the input invalid.
 * (Field itself clones its input on the server: inputs from async server pages reach the client
 * as lazy references, which cloneElement cannot handle.)
 */
export function FieldMessage({ id, name, hint }: { id: string; name: string; hint?: string }) {
  const { state } = useFormCtx()
  const error = state?.fieldErrors?.[name]
  useEffect(() => {
    const el = document.getElementById(id)
    if (!el) return
    if (error) el.setAttribute('aria-invalid', 'true')
    else el.removeAttribute('aria-invalid')
  }, [id, error])
  if (error) {
    return (
      <p id={`${id}-err`} role="alert" className="mt-1 text-xs font-medium text-alert">
        {error}
      </p>
    )
  }
  return hint ? (
    <p id={`${id}-hint`} className="mt-1 text-xs text-muted">
      {hint}
    </p>
  ) : null
}

export function Submit({ children, className = 'btn btn-primary', pendingText }: { children: ReactNode; className?: string; pendingText?: string }) {
  const { pending } = useFormCtx()
  return (
    <button type="submit" className={className} disabled={pending} aria-busy={pending}>
      {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
      {pending && pendingText ? pendingText : children}
    </button>
  )
}
