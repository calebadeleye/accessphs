import 'server-only'
import { cache } from 'react'
import { api } from './api'
import type { Area, Me, One } from './types'

/** The signed-in staff member, fetched once per request. Redirects to /login without a valid session. */
export const getMe = cache(async (): Promise<Me> => (await api<One<Me>>('/auth/me')).data)

export function can(me: Me, area: Area) {
  return me.areas.includes('*') || me.areas.includes(area)
}
