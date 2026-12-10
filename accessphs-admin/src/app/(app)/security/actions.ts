'use server'

import QRCode from 'qrcode'
import { refresh } from 'next/cache'
import { unstable_rethrow } from 'next/navigation'
import { api, ApiError } from '@/lib/api'
import type { One } from '@/lib/types'

export type SecurityState = {
  ok: boolean
  message?: string
  fieldErrors?: Record<string, string>
  at: number
  setup?: { secret: string; qr: string }
  recoveryCodes?: string[]
} | null

async function attempt(fn: () => Promise<Partial<NonNullable<SecurityState>>>): Promise<SecurityState> {
  try {
    return { ok: true, at: Date.now(), ...(await fn()) }
  } catch (e) {
    unstable_rethrow(e)
    if (e instanceof ApiError) {
      const fieldErrors = e.errors ? Object.fromEntries(Object.entries(e.errors).map(([k, v]) => [k, v[0]])) : undefined
      return { ok: false, message: e.message, fieldErrors, at: Date.now() }
    }
    console.error(e)
    return { ok: false, message: 'Something went wrong. Please try again.', at: Date.now() }
  }
}

/** Step 1: a new secret, shown as a QR code rendered here on the server (the secret never leaves our servers for a QR service). */
export async function startTwoFactor(): Promise<SecurityState> {
  return attempt(async () => {
    const { data } = await api<One<{ secret: string; uri: string }>>('/auth/two-factor', { method: 'POST' })
    const qr = await QRCode.toString(data.uri, { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#0D1E66', light: '#FFFFFF' } })
    return { setup: { secret: data.secret, qr } }
  })
}

export async function confirmTwoFactor(_prev: SecurityState, fd: FormData): Promise<SecurityState> {
  return attempt(async () => {
    const { data } = await api<One<{ recoveryCodes: string[] }>>('/auth/two-factor/confirm', { body: { code: String(fd.get('code') ?? '') } })
    return { recoveryCodes: data.recoveryCodes, message: 'Two-factor sign-in is on.' }
  })
}

export async function regenerateCodes(_prev: SecurityState, fd: FormData): Promise<SecurityState> {
  return attempt(async () => {
    const { data } = await api<One<{ recoveryCodes: string[] }>>('/auth/two-factor/recovery-codes', { body: { current_password: String(fd.get('current_password') ?? '') } })
    return { recoveryCodes: data.recoveryCodes, message: 'New recovery codes created. The old ones no longer work.' }
  })
}

export async function disableTwoFactor(_prev: SecurityState, fd: FormData): Promise<SecurityState> {
  return attempt(async () => {
    await api('/auth/two-factor', { method: 'DELETE', body: { current_password: String(fd.get('current_password') ?? '') } })
    refresh()
    return { message: 'Two-factor sign-in is off.' }
  })
}

/** After the recovery codes have been saved: reload the shell (nav unlocks when setup was required). */
export async function finishSetup() {
  refresh()
}
