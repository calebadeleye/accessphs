'use server'

import { api } from '@/lib/api'
import { bool, run } from '@/lib/act'
import { lagosToUtc } from '@/lib/format'
import type { FormState } from '@/lib/types'

export async function advanceStage(id: string, stage: string, _prev: FormState) {
  return run(() => api(`/applications/${id}/actions/advance-stage`, { body: { stage } }), { success: 'Moved on.' })
}

export async function scheduleInterview(id: string, _prev: FormState, fd: FormData) {
  const at = String(fd.get('interview_at') ?? '')
  return run(
    () => api(`/applications/${id}/actions/schedule-interview`, { body: { interview_at: lagosToUtc(at) ?? '', details: String(fd.get('details') ?? '').trim() || null, notify: bool(fd, 'notify') } }),
    { success: 'Interview scheduled.' }
  )
}

export async function rejectApplication(id: string, _prev: FormState, fd: FormData) {
  return run(() => api(`/applications/${id}/actions/reject`, { body: { reason: String(fd.get('reason') ?? '').trim() || null, notify: bool(fd, 'notify') } }), { success: 'Application rejected.' })
}
