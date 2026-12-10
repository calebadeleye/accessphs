import 'server-only'
import { refresh } from 'next/cache'
import { redirect, unstable_rethrow } from 'next/navigation'
import { ApiError } from './api'
import type { FormState } from './types'

/**
 * Runs a server-action body and turns API errors into form state the UI can show next to fields.
 * On success it refreshes the current screen, or redirects when `redirectTo` is given.
 */
export async function run(
  fn: () => Promise<unknown>,
  opts: { success?: string; redirectTo?: string | ((result: unknown) => string) } = {}
): Promise<FormState> {
  let result: unknown
  try {
    result = await fn()
  } catch (e) {
    unstable_rethrow(e)
    if (e instanceof ApiError) {
      const fieldErrors = e.errors ? Object.fromEntries(Object.entries(e.errors).map(([k, v]) => [k, v[0]])) : undefined
      return { ok: false, message: e.status === 422 && fieldErrors ? 'Please check the highlighted fields.' : e.message, fieldErrors, at: Date.now() }
    }
    console.error(e)
    return { ok: false, message: 'Something went wrong. Please try again.', at: Date.now() }
  }
  if (opts.redirectTo) redirect(typeof opts.redirectTo === 'function' ? opts.redirectTo(result) : opts.redirectTo)
  refresh()
  return { ok: true, message: opts.success, at: Date.now() }
}

/** Reads trimmed strings from a form; empty strings become null when `nullable`. */
export function pick(fd: FormData, keys: string[], nullable: string[] = []) {
  const out: Record<string, string | null> = {}
  for (const k of keys) {
    if (!fd.has(k)) continue
    const v = String(fd.get(k) ?? '').trim()
    out[k] = v === '' && nullable.includes(k) ? null : v
  }
  return out
}

/** One item per non-empty line (feature lists, requirements); pass /[\n,]/ for comma-separated tags. */
export const lines = (fd: FormData, key: string, separator: RegExp = /\r?\n/) =>
  String(fd.get(key) ?? '')
    .split(separator)
    .map(s => s.trim())
    .filter(Boolean)

export const bool = (fd: FormData, key: string) => fd.get(key) === 'on' || fd.get(key) === 'true'
