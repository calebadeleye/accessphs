'use server'

import { api } from '@/lib/api'
import { bool, run } from '@/lib/act'
import type { FormState } from '@/lib/types'

/** Sent as multipart so a file can ride along; updates use POST + _method=PUT (PHP only parses multipart on POST). */
export async function saveResource(id: number | null, _prev: FormState, fd: FormData) {
  const out = new FormData()
  for (const k of ['title', 'slug', 'type', 'access', 'summary', 'file_url']) out.set(k, String(fd.get(k) ?? '').trim())
  out.set('published', bool(fd, 'published') ? '1' : '0')
  const file = fd.get('file')
  if (file instanceof File && file.size > 0) out.set('file', file)
  if (!out.get('file_url')) out.delete('file_url')
  if (id) {
    out.set('_method', 'PUT')
    return run(() => api(`/resources/${id}`, { form: out }), { success: 'Saved.' })
  }
  return run(() => api<{ data: { id: number } }>('/resources', { form: out }), { redirectTo: r => `/resources/${(r as { data: { id: number } }).data.id}` })
}

export async function unpublishResource(id: number, _prev: FormState) {
  return run(() => api(`/resources/${id}/actions/unpublish`, { method: 'POST' }), { success: 'Taken off the website.' })
}

export async function deleteResource(id: number, _prev: FormState) {
  return run(() => api(`/resources/${id}`, { method: 'DELETE' }), { redirectTo: '/resources' })
}
