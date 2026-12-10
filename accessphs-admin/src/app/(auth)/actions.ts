'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { api, ApiError, SESSION_COOKIE } from '@/lib/api'
import { pick } from '@/lib/act'
import type { FormState, Me, One } from '@/lib/types'

const fail = (e: unknown): FormState => {
  if (e instanceof ApiError) {
    const fieldErrors = e.errors ? Object.fromEntries(Object.entries(e.errors).map(([k, v]) => [k, v[0]])) : undefined
    return { ok: false, message: e.status === 429 ? 'Too many attempts. Wait a minute and try again.' : e.message, fieldErrors, at: Date.now() }
  }
  return { ok: false, message: 'The back office could not reach the server. Try again shortly.', at: Date.now() }
}

/** Only same-site paths, never `//evil.com` or absolute URLs. */
const safeNext = (v: FormDataEntryValue | null) => {
  const s = String(v ?? '')
  return s.startsWith('/') && !s.startsWith('//') && !s.startsWith('/\\') ? s : '/'
}

export async function login(_prev: FormState, fd: FormData): Promise<FormState> {
  const { email, password } = pick(fd, ['email', 'password'])
  if (!email || !password) return { ok: false, message: 'Enter your email and password.', at: Date.now() }
  let token: string
  try {
    const res = await api<One<{ token: string; user: Me }>>('/auth/login', { body: { email, password, device: 'Back office (web)' }, anonymous: true })
    token = res.data.token
  } catch (e) {
    return fail(e)
  }
  ;(await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 12 // matches the API's token lifetime
  })
  redirect(safeNext(fd.get('next')))
}

export async function logout() {
  try {
    await api('/auth/logout', { method: 'POST' })
  } catch {
    // Token already invalid: clearing the cookie is enough.
  }
  ;(await cookies()).delete(SESSION_COOKIE)
  redirect('/login')
}

export async function forgotPassword(_prev: FormState, fd: FormData): Promise<FormState> {
  try {
    const res = await api<One<{ message: string }>>('/auth/forgot-password', { body: pick(fd, ['email']), anonymous: true })
    return { ok: true, message: res.data.message, at: Date.now() }
  } catch (e) {
    return fail(e)
  }
}

/** Sets a password from an emailed link: both invites and resets. */
export async function setPassword(_prev: FormState, fd: FormData): Promise<FormState> {
  const body = pick(fd, ['token', 'email', 'password', 'password_confirmation'])
  try {
    await api('/auth/reset-password', { body, anonymous: true })
  } catch (e) {
    return fail(e)
  }
  redirect('/login?set=1')
}
