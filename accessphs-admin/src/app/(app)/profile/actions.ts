'use server'

import { api } from '@/lib/api'
import { pick, run } from '@/lib/act'
import type { FormState } from '@/lib/types'

export async function updateProfile(_prev: FormState, fd: FormData) {
  return run(() => api('/auth/me', { method: 'PUT', body: pick(fd, ['name', 'phone'], ['phone']) }), { success: 'Profile saved.' })
}

export async function changePassword(_prev: FormState, fd: FormData) {
  return run(() => api('/auth/change-password', { body: pick(fd, ['current_password', 'password', 'password_confirmation']) }), { success: 'Password changed. Other devices have been signed out.' })
}
