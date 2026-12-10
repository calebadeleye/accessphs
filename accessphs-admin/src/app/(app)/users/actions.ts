'use server'

import { api } from '@/lib/api'
import { pick, run } from '@/lib/act'
import type { FormState } from '@/lib/types'

export async function inviteUser(_prev: FormState, fd: FormData) {
  return run(() => api('/users', { body: pick(fd, ['name', 'email', 'role', 'phone'], ['phone']) }), { success: 'Invite sent. The link is valid for 3 days.' })
}

export async function changeRole(id: number, _prev: FormState, fd: FormData) {
  return run(() => api(`/users/${id}/actions/change-role`, { body: { role: fd.get('role') } }), { success: 'Role changed.' })
}

export async function suspendUser(id: number, _prev: FormState) {
  return run(() => api(`/users/${id}/actions/suspend`, { method: 'POST' }), { success: 'Suspended and signed out everywhere.' })
}

export async function reinstateUser(id: number, _prev: FormState) {
  return run(() => api(`/users/${id}/actions/reinstate`, { method: 'POST' }), { success: 'Reinstated.' })
}

export async function resetUserPassword(id: number, _prev: FormState) {
  return run(() => api(`/users/${id}/actions/reset-password`, { method: 'POST' }), { success: 'Email sent.' })
}

export async function resetUserTwoFactor(id: number, _prev: FormState) {
  return run(() => api(`/users/${id}/actions/reset-two-factor`, { method: 'POST' }), { success: 'Two-factor reset. They have been signed out.' })
}
