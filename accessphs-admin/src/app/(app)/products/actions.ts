'use server'

import { api } from '@/lib/api'
import { bool, lines, pick, run } from '@/lib/act'
import type { FormState } from '@/lib/types'

export async function saveProduct(id: number | null, _prev: FormState, fd: FormData) {
  const body = {
    ...pick(fd, ['name', 'slug', 'chip', 'product_category_id', 'status', 'deployment', 'price', 'description', 'logo_url', 'banner_url', 'video_url', 'sort'], ['logo_url', 'banner_url', 'video_url']),
    features: lines(fd, 'features'),
    screenshots: lines(fd, 'screenshots'),
    published: bool(fd, 'published')
  }
  return id
    ? run(() => api(`/products/${id}`, { method: 'PUT', body }), { success: 'Saved. The website updates within seconds.' })
    : run(() => api('/products', { body }), { redirectTo: '/products' })
}

export async function deleteProduct(id: number, _prev: FormState) {
  return run(() => api(`/products/${id}`, { method: 'DELETE' }), { redirectTo: '/products' })
}

export async function saveCategory(id: number | null, _prev: FormState, fd: FormData) {
  const body = pick(fd, ['name', 'slug', 'sort'])
  return id ? run(() => api(`/categories/${id}`, { method: 'PUT', body }), { success: 'Saved.' }) : run(() => api('/categories', { body }), { success: 'Category added.' })
}

export async function deleteCategory(id: number, _prev: FormState) {
  return run(() => api(`/categories/${id}`, { method: 'DELETE' }), { success: 'Deleted.' })
}
