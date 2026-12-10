'use server'

import { api } from '@/lib/api'
import { lines, pick, run } from '@/lib/act'
import { lagosToUtc } from '@/lib/format'
import type { FormState } from '@/lib/types'


export async function saveArticle(id: number | null, _prev: FormState, fd: FormData) {
  const f = pick(fd, ['title', 'slug', 'category', 'author', 'status', 'published_at', 'body', 'photo_url', 'meta_title', 'meta_description', 'og_image'], ['published_at', 'photo_url', 'meta_title', 'meta_description', 'og_image'])
  const body = { ...f, published_at: lagosToUtc(f.published_at), tags: lines(fd, 'tags', /[\n,]/) }
  return id
    ? run(() => api(`/news/${id}`, { method: 'PUT', body }), { success: 'Saved.' })
    : run(() => api<{ data: { id: number } }>('/news', { body }), { redirectTo: r => `/news/${(r as { data: { id: number } }).data.id}` })
}

export async function deleteArticle(id: number, _prev: FormState) {
  return run(() => api(`/news/${id}`, { method: 'DELETE' }), { redirectTo: '/news' })
}
