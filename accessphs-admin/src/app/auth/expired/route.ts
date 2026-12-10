import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { SESSION_COOKIE } from '@/lib/api'

/** The API rejected the token (expired, signed out elsewhere, or suspended): drop it and sign in again. */
export async function GET() {
  ;(await cookies()).delete(SESSION_COOKIE)
  redirect('/login?expired=1')
}
