'use server'

import { api } from '@/lib/api'
import { run } from '@/lib/act'
import { lagosToUtc } from '@/lib/format'
import type { Audience, Campaign, FormState, One } from '@/lib/types'

export async function createCampaign(_prev: FormState, fd: FormData) {
  const template = String(fd.get('template_id') ?? '')
  return run(() => api<One<Campaign>>('/campaigns', { body: { name: String(fd.get('name') ?? '').trim(), template_id: template ? Number(template) : null } }), {
    redirectTo: r => `/campaigns/${(r as One<Campaign>).data.id}`
  })
}

const audienceFrom = (fd: FormData): Audience => ({
  all: fd.get('audience_all') === 'on',
  lists: fd.getAll('lists').map(Number),
  tags: fd.getAll('tags').map(String),
  sources: fd.getAll('sources').map(String) as Audience['sources']
})

export async function saveCampaign(id: number, _prev: FormState, fd: FormData) {
  const s = (k: string) => String(fd.get(k) ?? '').trim()
  return run(
    () => api(`/campaigns/${id}`, { method: 'PUT', body: { name: s('name'), subject: s('subject') || null, preheader: s('preheader') || null, body: s('body') || null, audience: audienceFrom(fd) } }),
    { success: 'Saved. The preview is up to date.' }
  )
}

/** Live count for the audience picker (not saved). */
export async function countAudience(a: Audience): Promise<number | null> {
  try {
    return (await api<One<{ count: number }>>('/campaigns/audience-count', { body: a })).data.count
  } catch {
    return null
  }
}

export async function sendTest(id: number, _prev: FormState, fd: FormData) {
  const emails = String(fd.get('emails') ?? '')
    .split(/[\s,;]+/)
    .map(e => e.trim())
    .filter(Boolean)
  let message = ''
  const state = await run(async () => {
    message = (await api<One<{ message: string }>>(`/campaigns/${id}/actions/send-test`, { body: { emails } })).data.message
  })
  return state?.ok ? { ...state, message } : state
}

export async function sendNow(id: number, _prev: FormState) {
  return run(() => api(`/campaigns/${id}/actions/schedule`, { body: {} }), { success: 'Sending has started.' })
}

export async function scheduleCampaign(id: number, _prev: FormState, fd: FormData) {
  return run(() => api(`/campaigns/${id}/actions/schedule`, { body: { scheduled_at: lagosToUtc(String(fd.get('scheduled_at') ?? '')) ?? '' } }), { success: 'Scheduled.' })
}

export async function cancelCampaign(id: number, _prev: FormState) {
  return run(() => api(`/campaigns/${id}/actions/cancel`, { method: 'POST' }), { success: 'Done.' })
}

export async function duplicateCampaign(id: number, _prev: FormState) {
  return run(() => api<One<Campaign>>(`/campaigns/${id}/actions/duplicate`, { method: 'POST' }), { redirectTo: r => `/campaigns/${(r as One<Campaign>).data.id}` })
}

export async function deleteCampaign(id: number, _prev: FormState) {
  return run(() => api(`/campaigns/${id}`, { method: 'DELETE' }), { redirectTo: '/campaigns' })
}
