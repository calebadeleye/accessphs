'use client'

import { startTransition, useActionState, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Loader2 } from 'lucide-react'
import type { FormState } from '@/lib/types'

type ActionFn = (prev: FormState, fd: FormData) => Promise<FormState>

/**
 * A button that runs a server action. With `confirm`, it opens a dialog first; `fields` adds inputs to
 * that dialog (a rejection reason, a payment amount). Errors from the API are shown in the dialog,
 * or beside the button when there is no dialog.
 */
export function ActionButton({
  action,
  children,
  variant = 'secondary',
  size = 'sm',
  confirm,
  confirmLabel = 'Confirm',
  fields,
  hidden
}: {
  action: ActionFn
  children: ReactNode
  variant?: 'primary' | 'secondary' | 'danger'
  size?: 'sm' | 'md'
  confirm?: { title: string; body?: ReactNode }
  confirmLabel?: string
  fields?: ReactNode
  hidden?: Record<string, string>
}) {
  const [state, dispatch, pending] = useActionState(action, null)
  const dialog = useRef<HTMLDialogElement>(null)
  const [openAt, setOpenAt] = useState<number | null>(null)
  const titleId = useId()
  const cls = `btn btn-${variant} ${size === 'sm' ? 'btn-sm' : ''}`

  // Close the dialog once the action succeeds after it was opened.
  useEffect(() => {
    if (state?.ok && openAt !== null && (state.at ?? 0) > openAt) dialog.current?.close()
  }, [state, openAt])

  const submit = (fd: FormData) => startTransition(() => dispatch(fd))
  const hiddenInputs = hidden ? Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />) : null

  if (!confirm) {
    return (
      <form
        action={dispatch}
        onSubmit={e => {
          e.preventDefault()
          submit(new FormData(e.currentTarget))
        }}
        className="inline-flex flex-col items-start gap-1"
      >
        {hiddenInputs}
        <button type="submit" className={cls} disabled={pending}>
          {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
          {children}
        </button>
        {state && !state.ok ? (
          <span role="alert" className="text-xs font-medium text-alert">
            {state.message}
          </span>
        ) : null}
      </form>
    )
  }

  return (
    <>
      <button
        type="button"
        className={cls}
        onClick={() => {
          setOpenAt(Date.now())
          dialog.current?.showModal()
        }}
      >
        {children}
      </button>
      <dialog ref={dialog} aria-labelledby={titleId} className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-2xl p-0 shadow-2xl backdrop:bg-navy-deep/50">
        <form
          action={dispatch}
          onSubmit={e => {
            e.preventDefault()
            submit(new FormData(e.currentTarget))
          }}
          className="p-6"
        >
          {hiddenInputs}
          <h2 id={titleId} className="text-lg font-bold">
            {confirm.title}
          </h2>
          {confirm.body ? <div className="mt-2 text-sm text-muted">{confirm.body}</div> : null}
          {fields ? <div className="mt-5 grid gap-4">{fields}</div> : null}
          {state && !state.ok && openAt !== null && (state.at ?? 0) > openAt ? (
            <p role="alert" className="mt-4 rounded-xl bg-alert-wash px-3 py-2.5 text-sm font-medium text-alert">
              {state.message}
              {state.fieldErrors ? ' ' + Object.values(state.fieldErrors).join(' ') : ''}
            </p>
          ) : null}
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" className="btn btn-secondary" onClick={() => dialog.current?.close()}>
              Cancel
            </button>
            <button type="submit" className={`btn btn-${variant === 'secondary' ? 'primary' : variant}`} disabled={pending}>
              {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
              {confirmLabel}
            </button>
          </div>
        </form>
      </dialog>
    </>
  )
}
