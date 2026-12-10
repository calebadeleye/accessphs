import 'server-only'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

/**
 * Server-side client for the Access PHS admin API. The staff token lives only in an httpOnly cookie
 * on this server; the browser never sees it and never calls the API directly.
 */
const API_URL = (process.env.ACCESSPHS_API_URL ?? '').replace(/\/$/, '')
export const SESSION_COOKIE = 'aphs_admin_session'

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public errors?: Record<string, string[]>,
    public code?: string
  ) {
    super(message)
  }
}

type Init = {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  body?: unknown
  form?: FormData
  query?: Record<string, string | number | undefined | null>
  /** For login and password screens, which run without a session. */
  anonymous?: boolean
}

export async function token() {
  return (await cookies()).get(SESSION_COOKIE)?.value
}

export async function api<T = unknown>(path: string, init: Init = {}): Promise<T> {
  if (!API_URL) throw new ApiError(503, 'The back office is not connected to the API (ACCESSPHS_API_URL).')
  const t = init.anonymous ? undefined : await token()
  if (!init.anonymous && !t) redirect('/login')

  const qs = init.query
    ? '?' + new URLSearchParams(Object.entries(init.query).filter(([, v]) => v !== undefined && v !== null && v !== '').map(([k, v]) => [k, String(v)]))
    : ''
  let res: Response
  try {
    res = await fetch(`${API_URL}/admin${path}${qs}`, {
      method: init.method ?? (init.body || init.form ? 'POST' : 'GET'),
      headers: {
        Accept: 'application/json',
        ...(init.form ? {} : { 'Content-Type': 'application/json' }),
        ...(t ? { Authorization: `Bearer ${t}` } : {})
      },
      body: init.form ?? (init.body !== undefined ? JSON.stringify(init.body) : undefined),
      cache: 'no-store',
      signal: AbortSignal.timeout(20000)
    })
  } catch {
    throw new ApiError(503, 'The API could not be reached. Try again in a moment.')
  }

  if (res.status === 401 && !init.anonymous) {
    // Expired or revoked token (e.g. the account was suspended). The login page clears the cookie.
    redirect('/auth/expired')
  }
  if (res.status === 204) return undefined as T
  const json = res.headers.get('content-type')?.includes('json') ? await res.json() : undefined
  if (res.status === 403 && json?.code === 'two_factor_setup_required') {
    // The role requires two-factor sign-in and it isn't on yet.
    redirect('/security?required=1')
  }
  if (!res.ok) throw new ApiError(res.status, json?.message || res.statusText, json?.errors, json?.code)
  return json as T
}

/** Fetches a binary download (CVs, resources) through the API with the staff token. */
export async function apiFile(path: string): Promise<Response> {
  const t = await token()
  if (!t) redirect('/login')
  return fetch(`${API_URL}/admin${path}`, { headers: { Authorization: `Bearer ${t}` }, cache: 'no-store' })
}
