'use server'

import { api } from '@/lib/api'
import { lines, pick, run } from '@/lib/act'
import type { FormState, One } from '@/lib/types'

const tagsOf = (fd: FormData) => lines(fd, 'tags', /[\n,;]/)

export async function addContact(_prev: FormState, fd: FormData) {
  const v = pick(fd, ['email', 'name', 'organisation', 'consent_note'], ['name', 'organisation'])
  return run(() => api('/contacts', { body: { ...v, tags: tagsOf(fd), lists: fd.getAll('lists').map(Number) } }), { success: 'Contact added.' })
}

export async function updateContact(id: number, _prev: FormState, fd: FormData) {
  const v = pick(fd, ['name', 'organisation'], ['name', 'organisation'])
  return run(() => api(`/contacts/${id}`, { method: 'PUT', body: { ...v, tags: tagsOf(fd), lists: fd.getAll('lists').map(Number) } }), { success: 'Saved.' })
}

export async function unsubscribeContact(id: number, _prev: FormState) {
  return run(() => api(`/contacts/${id}/actions/unsubscribe`, { method: 'POST' }), { success: 'Unsubscribed.' })
}

export async function deleteContact(id: number, _prev: FormState) {
  return run(() => api(`/contacts/${id}`, { method: 'DELETE' }), { success: 'Deleted.' })
}

type ImportResult = { created: number; updated: number; suppressed: number; invalid: number; invalidRows: number[] }

export async function importContacts(_prev: FormState, fd: FormData) {
  const out = new FormData()
  const file = fd.get('file')
  if (file instanceof File && file.size > 0) out.set('file', file)
  for (const k of ['list_id', 'tags', 'consent_note']) {
    const v = String(fd.get(k) ?? '').trim()
    if (v) out.set(k, v)
  }
  if (fd.get('consent_confirmed') === 'on') out.set('consent_confirmed', '1')
  let r: ImportResult | undefined
  const state = await run(async () => {
    r = (await api<One<ImportResult>>('/contacts/import', { form: out })).data
  })
  if (!state?.ok || !r) return state
  const parts = [`${r.created} added`, `${r.updated} already here (details filled in)`]
  if (r.suppressed) parts.push(`${r.suppressed} skipped because they unsubscribed`)
  if (r.invalid) parts.push(`${r.invalid} ${r.invalid === 1 ? 'row' : 'rows'} without a valid email (row ${r.invalidRows.join(', ')}${r.invalid > r.invalidRows.length ? '…' : ''})`)
  return { ...state, message: `Import finished: ${parts.join('; ')}.` }
}

export async function saveList(id: number | null, _prev: FormState, fd: FormData) {
  const v = pick(fd, ['name', 'description'], ['description'])
  return run(() => (id ? api(`/contact-lists/${id}`, { method: 'PUT', body: v }) : api('/contact-lists', { body: v })), { success: id ? 'Saved.' : 'List created.' })
}

export async function deleteList(id: number, _prev: FormState) {
  return run(() => api(`/contact-lists/${id}`, { method: 'DELETE' }), { success: 'List deleted. Its contacts were kept.' })
}
