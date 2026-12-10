'use server'

import { api } from '@/lib/api'
import { pick, run } from '@/lib/act'
import type { FormState } from '@/lib/types'

export async function approve(id: number, _prev: FormState, fd: FormData) {
  const edits = pick(fd, ['quote', 'name', 'organisation', 'role'], ['organisation', 'role'])
  return run(() => api(`/testimonials/${id}/actions/approve`, { body: edits }), { success: 'Approved and published.' })
}

export async function reject(id: number, _prev: FormState, fd: FormData) {
  return run(() => api(`/testimonials/${id}/actions/reject`, { body: pick(fd, ['reason'], ['reason']) }), { success: 'Rejected.' })
}
