'use client'

import { startTransition, useActionState, type FormEvent } from 'react'
import type { FormResult } from '@/lib/types'

/**
 * Like useActionState, but once hydrated submits through onSubmit (preventDefault), so React does not
 * reset the form afterwards and a failed validation keeps everything the visitor typed.
 * `formAction` stays on the form for submissions before hydration: they still POST to the Server Action
 * instead of falling back to a GET that would put personal data in the URL.
 */
export function useFormAction(action: (prev: FormResult | null, fd: FormData) => Promise<FormResult>) {
  const [state, dispatch, pending] = useActionState(action, null)
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    startTransition(() => dispatch(fd))
  }
  return { state, onSubmit, formAction: dispatch, pending }
}
