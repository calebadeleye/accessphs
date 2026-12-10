'use server'

import { api } from '@/lib/api'
import { pick, run } from '@/lib/act'
import type { FormState } from '@/lib/types'

export async function moveLead(id: string, status: string, _prev: FormState, fd: FormData) {
  return run(() => api(`/leads/${id}/actions/mark-${status}`, { body: pick(fd, ['note'], ['note']) }), { success: `Marked ${status}.` })
}

export async function assignLead(id: string, ownerId: number | null, _prev: FormState) {
  return run(() => api(`/leads/${id}/actions/assign-owner`, { body: { owner_id: ownerId } }), { success: 'Owner updated.' })
}

export async function assignLeadTo(id: string, _prev: FormState, fd: FormData) {
  const v = String(fd.get('owner_id') ?? '')
  return run(() => api(`/leads/${id}/actions/assign-owner`, { body: { owner_id: v ? Number(v) : null } }), { success: 'Owner updated.' })
}

export async function updateLead(id: string, _prev: FormState, fd: FormData) {
  return run(() => api(`/leads/${id}`, { method: 'PUT', body: pick(fd, ['notes', 'phone'], ['notes', 'phone']) }), { success: 'Saved.' })
}

export async function createLead(_prev: FormState, fd: FormData) {
  return run(
    () => api<{ data: { id: string } }>('/leads', { body: pick(fd, ['name', 'organisation', 'email', 'phone', 'interest', 'facility_type', 'message', 'source'], ['phone', 'facility_type', 'message', 'source']) }),
    { redirectTo: r => `/leads/${(r as { data: { id: string } }).data.id}` }
  )
}
