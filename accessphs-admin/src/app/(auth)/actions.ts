'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { api, ApiError, SESSION_COOKIE } from '@/lib/api'
import { pick } from '@/lib/act'
import type { FormState, Me, One } from '@/lib/types'

const fail = (e: unknown): FormState => {
  if (e instanceof ApiError) {
    const fieldErrors = e.errors ? Object.fromEntries(Object.entries(e.errors).map(([k, v]) => [k, v[0]])) : undefined
    // Field errors show beside their field; repeating them under the form would say everything twice.
    const message = e.status === 429 ? 'Too many attempts. Wait a minute and try again.' : fieldErrors ? undefined : e.message
    return { ok: false, message, fieldErrors, at: Date.now() }
  }
  return { ok: false, message: 'The back office could not reach the server. Try again shortly.', at: Date.now() }
}

/** Only same-site paths, never `//evil.com` or absolute URLs. */
const safeNext = (v: FormDataEntryValue | null) => {
  const s = String(v ?? '')
  return s.startsWith('/') && !s.startsWith('//') && !s.startsWith('/\\') ? s : '/'
}

/** Holds the API's encrypted two-factor challenge between the password and code steps (never readable by scripts). */
const CHALLENGE_COOKIE = 'aphs_admin_2fa'
const DEVICE = 'Back office (web)'

type LoginResult = { token: string; user: Me } | { twoFactor: true; challenge: string }

async function startSession(token: string) {
  ;(await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 12 // matches the API's token lifetime
  })
}

export async function login(_prev: FormState, fd: FormData): Promise<FormState> {
  const { email, password } = pick(fd, ['email', 'password'])
  if (!email || !password) return { ok: false, message: 'Enter your email and password.', at: Date.now() }
  const next = safeNext(fd.get('next'))
  let result: LoginResult
  try {
    result = (await api<One<LoginResult>>('/auth/login', { body: { email, password, device: DEVICE }, anonymous: true })).data
  } catch (e) {
    return fail(e)
  }
  if ('twoFactor' in result) {
    ;(await cookies()).set(CHALLENGE_COOKIE, result.challenge, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 60 * 5 // the API's challenge lifetime
    })
    redirect(`/login/verify?next=${encodeURIComponent(next)}`)
  }
  await startSession(result.token)
  redirect(next)
}

export async function verifyTwoFactor(_prev: FormState, fd: FormData): Promise<FormState> {
  const jar = await cookies()
  const challenge = jar.get(CHALLENGE_COOKIE)?.value
  if (!challenge) return { ok: false, message: 'This sign-in has expired. Please sign in again.', at: Date.now() }
  const { code, recovery_code } = pick(fd, ['code', 'recovery_code'])
  if (!code && !recovery_code) return { ok: false, message: 'Enter the code.', at: Date.now() }
  let token: string
  try {
    const body = recovery_code ? { challenge, recovery_code, device: DEVICE } : { challenge, code, device: DEVICE }
    token = (await api<One<{ token: string }>>('/auth/two-factor-challenge', { body, anonymous: true })).data.token
  } catch (e) {
    const state = fail(e)
    // The API reports an expired challenge on `code`; the recovery form only has `recovery_code`.
    if (recovery_code && state?.fieldErrors?.code) state.fieldErrors = { recovery_code: state.fieldErrors.code }
    return state
  }
  jar.delete(CHALLENGE_COOKIE)
  await startSession(token)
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
