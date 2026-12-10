'use server'

import { api } from '@/lib/api'
import { pick, run } from '@/lib/act'
import type { FormState } from '@/lib/types'

export async function saveClient(id: number | null, _prev: FormState, fd: FormData) {
  const body = pick(fd, ['name', 'billing_email', 'contact_name', 'phone', 'address', 'notes'], ['contact_name', 'phone', 'address', 'notes'])
  return id
    ? run(() => api(`/clients/${id}`, { method: 'PUT', body }), { success: 'Saved.' })
    : run(() => api<{ data: { id: number } }>('/clients', { body }), { redirectTo: r => `/clients/${(r as { data: { id: number } }).data.id}` })
}
