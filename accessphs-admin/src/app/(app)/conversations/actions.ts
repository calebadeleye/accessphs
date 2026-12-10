'use server'

import { api } from '@/lib/api'
import { pick, run } from '@/lib/act'
import type { FormState } from '@/lib/types'

export async function reply(id: string, _prev: FormState, fd: FormData) {
  return run(() => api(`/conversations/${id}/actions/reply`, { body: pick(fd, ['body']) }), { success: 'Reply emailed.' })
}

export async function closeConversation(id: string, _prev: FormState) {
  return run(() => api(`/conversations/${id}/actions/close`, { method: 'POST' }), { success: 'Closed.' })
}

export async function assignConversation(id: string, assigneeId: number | null, _prev: FormState) {
  return run(() => api(`/conversations/${id}/actions/assign`, { body: { assignee_id: assigneeId } }), { success: 'Assigned.' })
}
