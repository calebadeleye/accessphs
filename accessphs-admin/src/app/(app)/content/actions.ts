'use server'

import { api } from '@/lib/api'
import { bool, run } from '@/lib/act'
import type { FormState } from '@/lib/types'
import { collectionDef, type CollectionKey } from './collections'

function fieldsFrom(collection: CollectionKey, fd: FormData) {
  const body: Record<string, string | boolean | null> = {}
  for (const f of collectionDef(collection).fields) {
    const v = String(fd.get(f.key) ?? '').trim()
    body[f.key] = v === '' && f.optional ? null : v
  }
  return body
}

export async function addItem(collection: CollectionKey, _prev: FormState, fd: FormData) {
  return run(() => api(`/collections/${collection}`, { body: fieldsFrom(collection, fd) }), { success: 'Added. The website updates within seconds.' })
}

export async function saveItem(collection: CollectionKey, id: number, _prev: FormState, fd: FormData) {
  return run(() => api(`/collections/${collection}/${id}`, { method: 'PUT', body: { ...fieldsFrom(collection, fd), published: bool(fd, 'published') } }), { success: 'Saved.' })
}

export async function deleteItem(collection: CollectionKey, id: number, _prev: FormState) {
  return run(() => api(`/collections/${collection}/${id}`, { method: 'DELETE' }), { success: 'Deleted.' })
}

export async function reorder(collection: CollectionKey, ids: number[], _prev: FormState) {
  return run(() => api(`/collections/${collection}/order`, { method: 'PUT', body: { ids } }))
}

/** Image upload for photo / logo / banner fields. Returns the public URL. */
export async function uploadImage(fd: FormData): Promise<{ ok: true; url: string } | { ok: false; message: string }> {
  const file = fd.get('file')
  if (!(file instanceof File) || !file.size) return { ok: false, message: 'Choose an image.' }
  const form = new FormData()
  form.set('file', file)
  try {
    const res = await api<{ data: { url: string } }>('/uploads', { form })
    return { ok: true, url: res.data.url }
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : 'Upload failed.' }
  }
}
