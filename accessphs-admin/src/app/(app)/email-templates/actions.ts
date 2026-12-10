'use server'

import { api } from '@/lib/api'
import { pick, run } from '@/lib/act'
import type { EmailTemplate, FormState, One } from '@/lib/types'

export async function saveTemplate(id: number | null, _prev: FormState, fd: FormData) {
  const v = pick(fd, ['name', 'subject', 'preheader', 'body'], ['preheader'])
  if (id) return run(() => api(`/email-templates/${id}`, { method: 'PUT', body: v }), { success: 'Saved.' })
  return run(() => api<One<EmailTemplate>>('/email-templates', { body: v }), { redirectTo: '/email-templates' })
}

export async function deleteTemplate(id: number, _prev: FormState) {
  return run(() => api(`/email-templates/${id}`, { method: 'DELETE' }), { redirectTo: '/email-templates' })
}
