'use server'

import { api } from '@/lib/api'
import { lines, pick, run } from '@/lib/act'
import type { FormState } from '@/lib/types'

export async function saveCareer(id: number | null, _prev: FormState, fd: FormData) {
  const f = pick(fd, ['role', 'slug', 'department', 'location', 'type', 'status', 'description', 'max_applications', 'closes_at'], ['max_applications', 'closes_at'])
  const body = { ...f, requirements: lines(fd, 'requirements') }
  return id ? run(() => api(`/careers/${id}`, { method: 'PUT', body }), { success: 'Saved.' }) : run(() => api('/careers', { body }), { redirectTo: '/careers' })
}

export async function closeCareer(id: number, _prev: FormState) {
  return run(() => api(`/careers/${id}/actions/close`, { method: 'POST' }), { success: 'Role closed to new applications.' })
}
