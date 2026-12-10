'use server'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { site } from './site'
import { parseInvoiceNumber } from './invoice-number'
import type { FormResult, Invoice } from './types'

/**
 * Server Actions for every public form. The browser never talks to the backend directly:
 * these validate input, drop spam (honeypot), and call the backend's `/marketing/*` API.
 *
 * Without ACCESSPHS_API_URL:
 * - in development they simulate the backend so every UI state can be tested;
 * - in production they fail visibly with a fallback contact, never a fake success (audit §3).
 */
const API_URL = process.env.ACCESSPHS_API_URL?.replace(/\/$/, '')
const MOCK = !API_URL && process.env.NODE_ENV !== 'production'

const unavailable: FormResult = {
  ok: false,
  message: `We couldn't send this right now. Please email ${site.email} or call ${site.phone} and we'll pick it up.`
}

class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public errors?: Record<string, string[] | string>
  ) {
    super(message)
  }
}

async function api<T>(path: string, init: { method?: string; body?: unknown; form?: FormData } = {}): Promise<T> {
  if (!API_URL) throw new ApiError(503, 'API not configured')
  const res = await fetch(`${API_URL}/marketing${path}`, {
    method: init.method ?? (init.body || init.form ? 'POST' : 'GET'),
    headers: {
      Accept: 'application/json',
      ...(init.form ? {} : { 'Content-Type': 'application/json' }),
      ...(await visitorHeaders())
    },
    body: init.form ?? (init.body ? JSON.stringify(init.body) : undefined),
    cache: 'no-store',
    signal: AbortSignal.timeout(15000)
  })
  const json = res.headers.get('content-type')?.includes('json') ? await res.json() : undefined
  if (!res.ok) throw new ApiError(res.status, json?.message ?? res.statusText, json?.errors)
  return (json?.data ?? json) as T
}

/**
 * Every request reaches the backend from this server, so it passes on the visitor's IP (with the shared
 * site key) for per-visitor rate limiting of forms and payments.
 */
async function visitorHeaders(): Promise<Record<string, string>> {
  const key = process.env.SITE_REVALIDATE_SECRET
  if (!key) return {}
  const h = await headers()
  const ip = h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || ''
  return ip ? { 'X-Site-Key': key, 'X-Visitor-IP': ip } : {}
}

function fieldErrorsFrom(e: unknown): Record<string, string> | undefined {
  if (!(e instanceof ApiError) || !e.errors) return undefined
  return Object.fromEntries(Object.entries(e.errors).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]))
}

const str = (fd: FormData, k: string) => String(fd.get(k) ?? '').trim()
const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)
const isSpam = (fd: FormData) => {
  const hit = str(fd, 'hp_field_x9') !== ''
  // Logged so a real person caught by the trap can be noticed (their submission is otherwise dropped).
  if (hit) console.warn('Form submission dropped by the bot trap')
  return hit
}
const wait = (ms: number) => new Promise(r => setTimeout(r, ms))
const ref = (prefix: string) => `${prefix}-${Date.now().toString(36).toUpperCase().slice(-6)}`

// ---------------------------------------------------------------- Demo / contact enquiry

export async function submitEnquiry(_prev: FormResult | null, fd: FormData): Promise<FormResult> {
  const data = {
    name: str(fd, 'name'),
    organisation: str(fd, 'organisation'),
    email: str(fd, 'email'),
    phone: str(fd, 'phone'),
    interest: str(fd, 'interest'),
    facilityType: str(fd, 'facilityType'),
    message: str(fd, 'message'),
    consent: fd.get('consent') === 'on',
    // Separate and optional: only ticked boxes join the mailing list.
    marketingOptIn: fd.get('marketing_opt_in') === 'on',
    source: 'contact_form'
  }
  const fieldErrors: Record<string, string> = {}
  if (data.name.length < 2) fieldErrors.name = 'Please tell us your name.'
  if (!data.organisation) fieldErrors.organisation = 'Which facility or organisation is this for?'
  if (!isEmail(data.email)) fieldErrors.email = 'Enter a valid email so we can reply.'
  if (!data.interest) fieldErrors.interest = 'Choose what you’re interested in.'
  if (!data.consent) fieldErrors.consent = 'We need your consent to store and reply to your enquiry.'
  if (Object.keys(fieldErrors).length) return { ok: false, message: 'Please check the highlighted fields.', fieldErrors }
  if (isSpam(fd)) return { ok: true, reference: ref('ENQ') }

  if (MOCK) {
    await wait(700)
    return { ok: true, reference: ref('ENQ') }
  }
  try {
    // Backend must: store the lead, email an acknowledgement to the visitor, notify the sales team.
    const lead = await api<{ id?: string; reference?: string }>('/leads', { body: data })
    return { ok: true, reference: lead?.reference ?? lead?.id }
  } catch (e) {
    const fe = fieldErrorsFrom(e)
    return fe ? { ok: false, message: 'Please check the highlighted fields.', fieldErrors: fe } : unavailable
  }
}

// ---------------------------------------------------------------- Support chat (asynchronous messaging)

export async function sendSupportMessage(input: {
  topic: string
  message: string
  name: string
  email: string
  conversationId?: string
  website?: string
}): Promise<FormResult & { conversationId?: string }> {
  if (input.website) return { ok: true, conversationId: 'ignored' }
  if (input.message.trim().length < 2) return { ok: false, message: 'Type a message first.' }
  if (!isEmail(input.email)) return { ok: false, message: 'Enter a valid email so we can reply.' }

  if (MOCK) {
    await wait(600)
    return { ok: true, conversationId: input.conversationId ?? ref('CHAT'), reference: ref('MSG') }
  }
  try {
    // Backend contract (stage 2): creates or continues a support conversation and emails the visitor a copy.
    const res = await api<{ id: string; reference?: string }>('/conversations', {
      body: { ...input, source: 'website_chat' }
    })
    return { ok: true, conversationId: res.id, reference: res.reference }
  } catch {
    return unavailable
  }
}

// ---------------------------------------------------------------- Testimonials

export async function submitTestimonial(_prev: FormResult | null, fd: FormData): Promise<FormResult> {
  const data = {
    name: str(fd, 'name'),
    organisation: str(fd, 'organisation') || null,
    role: str(fd, 'role') || null,
    audience: str(fd, 'audience') === 'PATIENT' ? 'PATIENT' : 'HEALTHCARE',
    email: str(fd, 'email'),
    quote: str(fd, 'quote'),
    consent: fd.get('consent') === 'on'
  }
  const fieldErrors: Record<string, string> = {}
  if (data.name.length < 2) fieldErrors.name = 'Please add your name.'
  if (!isEmail(data.email)) fieldErrors.email = 'Enter a valid email. We won’t publish it.'
  if (data.quote.length < 20) fieldErrors.quote = 'Tell us a little more (at least 20 characters).'
  if (!data.consent) fieldErrors.consent = 'Please confirm we may publish your words.'
  if (Object.keys(fieldErrors).length) return { ok: false, message: 'Please check the highlighted fields.', fieldErrors }
  if (isSpam(fd)) return { ok: true }
  if (MOCK) {
    await wait(600)
    return { ok: true }
  }
  try {
    await api('/testimonials', { body: data })
    return { ok: true }
  } catch (e) {
    const fe = fieldErrorsFrom(e)
    return fe ? { ok: false, message: 'Please check the highlighted fields.', fieldErrors: fe } : unavailable
  }
}

// ---------------------------------------------------------------- Careers

const MAX_CV_BYTES = 5 * 1024 * 1024
const CV_TYPES = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']

export async function applyForJob(_prev: FormResult | null, fd: FormData): Promise<FormResult> {
  const jobId = str(fd, 'jobId')
  const name = str(fd, 'name')
  const email = str(fd, 'email')
  const cv = fd.get('cv')
  const fieldErrors: Record<string, string> = {}
  if (name.length < 2) fieldErrors.name = 'Please add your full name.'
  if (!isEmail(email)) fieldErrors.email = 'Enter a valid email.'
  if (!(cv instanceof File) || cv.size === 0) fieldErrors.cv = 'Attach your CV.'
  else if (cv.size > MAX_CV_BYTES) fieldErrors.cv = 'Your CV must be 5 MB or smaller.'
  else if (!CV_TYPES.includes(cv.type)) fieldErrors.cv = 'Upload a PDF or Word document.'
  if (fd.get('consent') !== 'on') fieldErrors.consent = 'We need your consent to process your application.'
  if (Object.keys(fieldErrors).length) return { ok: false, message: 'Please check the highlighted fields.', fieldErrors }
  if (isSpam(fd)) return { ok: true }

  if (MOCK) {
    await wait(900)
    return { ok: true, reference: ref('APP') }
  }
  try {
    const out = new FormData()
    for (const k of ['name', 'email', 'phone', 'linkedin', 'coverLetter']) out.set(k, str(fd, k))
    out.set('cv', cv as File)
    const res = await api<{ id?: string; reference?: string }>(`/careers/${encodeURIComponent(jobId)}/apply`, { form: out })
    return { ok: true, reference: res?.reference ?? res?.id }
  } catch (e) {
    const fe = fieldErrorsFrom(e)
    return fe ? { ok: false, message: 'Please check the highlighted fields.', fieldErrors: fe } : unavailable
  }
}

// ---------------------------------------------------------------- Gated resources

export async function requestResource(_prev: FormResult | null, fd: FormData): Promise<FormResult> {
  const id = str(fd, 'resourceId')
  const email = str(fd, 'email')
  if (!isEmail(email)) return { ok: false, message: 'Enter a valid work email.', fieldErrors: { email: 'Enter a valid work email.' } }
  if (isSpam(fd)) return { ok: true }
  if (MOCK) {
    await wait(600)
    return { ok: true, message: `We’ve sent the download link to ${email}.` }
  }
  try {
    await api(`/resources/${encodeURIComponent(id)}/download`, { body: { email, name: str(fd, 'name'), organisation: str(fd, 'organisation') } })
    return { ok: true, message: `We’ve sent the download link to ${email}.` }
  } catch {
    return unavailable
  }
}

// ---------------------------------------------------------------- Invoices and payments

export type InvoiceLookup =
  | { ok: true; invoice: Invoice }
  | { ok: false; reason: 'not_found' | 'invalid' | 'unavailable'; message: string }

const mockInvoices: Record<string, Partial<Invoice>> = {
  // Development only (no API configured). Try 2026-0001-PEN2, 2026-0002-PA2D, 2026-0003-V2D2, 2026-0004-EXP2, 2026-0009-D2WN.
  'INV-2026-0001-PEN2': { status: 'open' },
  'INV-2026-0002-PA2D': { status: 'paid', paidAt: '2026-11-30T10:12:00Z', amountDue: 0, receiptUrl: '#receipt' },
  'INV-2026-0003-V2D2': { status: 'void', amountDue: 0 },
  'INV-2026-0004-EXP2': { status: 'expired' }
}

export async function lookupInvoice(input: { reference: string; email?: string }): Promise<InvoiceLookup> {
  const parsed = parseInvoiceNumber(input.reference)
  if (!parsed) {
    return { ok: false, reason: 'invalid', message: 'Enter the whole invoice number, including the 4 characters at the end, like INV-2026-0042-K7Q2.' }
  }
  const reference = parsed.full ?? input.reference.trim()
  if (input.email && !isEmail(input.email)) {
    return { ok: false, reason: 'invalid', message: 'That billing email doesn’t look right.' }
  }
  if (MOCK) {
    await wait(500)
    if (reference === 'INV-2026-0009-D2WN') return { ok: false, reason: 'unavailable', message: unavailableInvoice }
    const m = mockInvoices[reference]
    if (!m) return { ok: false, reason: 'not_found', message: notFoundInvoice }
    return {
      ok: true,
      invoice: {
        id: reference.toLowerCase(),
        reference,
        clientName: 'Grace Specialist Hospital',
        description: 'AccessEMR Platform subscription, Q1 2027 (120 beds)',
        currency: 'NGN',
        amount: 1850000,
        amountDue: 1850000,
        issuedAt: '2026-11-15',
        dueAt: m.status === 'expired' ? '2026-10-01' : '2026-12-31',
        status: 'open',
        ...m
      } as Invoice
    }
  }
  try {
    const q = new URLSearchParams({ reference, ...(input.email ? { email: input.email } : {}) })
    const invoice = await api<Invoice>(`/invoices/lookup?${q}`)
    return { ok: true, invoice }
  } catch (e) {
    if (e instanceof ApiError && (e.status === 404 || e.status === 422)) return { ok: false, reason: 'not_found', message: notFoundInvoice }
    return { ok: false, reason: 'unavailable', message: unavailableInvoice }
  }
}

const notFoundInvoice =
  'We couldn’t find an invoice with that number and email. Check the invoice email you received, or contact billing.'
const unavailableInvoice = `Online payment is temporarily unavailable. Your invoice is safe. Try again shortly or email ${site.email}.`

/** Starts a Paystack checkout. Only redirects to Paystack's own checkout host. */
export async function startPayment(input: { invoiceId: string; reference: string; email: string }): Promise<{ ok: false; message: string }> {
  if (!isEmail(input.email)) return { ok: false, message: 'Enter the email that should receive the receipt.' }
  let target: string
  if (MOCK) {
    await wait(600)
    target = `/make-payment/callback?reference=${encodeURIComponent(input.reference)}&trxref=MOCK-${Date.now()}`
  } else {
    try {
      const res = await api<{ authorizationUrl: string }>(`/invoices/${encodeURIComponent(input.invoiceId)}/actions/pay`, {
        body: { email: input.email, callbackUrl: `${site.url}/make-payment/callback` }
      })
      const url = new URL(res.authorizationUrl)
      if (url.protocol !== 'https:' || !/(^|\.)paystack\.(com|co)$/.test(url.hostname)) throw new Error('Unexpected checkout host')
      target = url.toString()
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) return { ok: false, message: 'This invoice has already been paid. Refresh to see the receipt.' }
      return { ok: false, message: unavailableInvoice }
    }
  }
  redirect(target)
}

export type PaymentResult = {
  status: 'success' | 'failed' | 'pending' | 'unknown'
  invoice?: Invoice
  amountPaid?: number
  paidAt?: string
  receiptUrl?: string | null
  channel?: string
}

export async function verifyPayment(reference: string, trxref?: string): Promise<PaymentResult> {
  if (!reference && !trxref) return { status: 'unknown' }
  if (MOCK) {
    await wait(400)
    return {
      status: 'success',
      amountPaid: 1850000,
      paidAt: new Date().toISOString(),
      receiptUrl: '#receipt',
      channel: 'card',
      invoice: { reference, clientName: 'Grace Specialist Hospital', currency: 'NGN' } as Invoice
    }
  }
  try {
    const q = new URLSearchParams({ ...(reference ? { reference } : {}), ...(trxref ? { trxref } : {}) })
    return await api<PaymentResult>(`/invoices/payment-status?${q}`)
  } catch {
    return { status: 'unknown' }
  }
}

// ---------------------------------------------------------------- Email unsubscribe (link in every campaign email)

export type Subscription = { email: string; subscribed: boolean } | null

const validToken = (t: string) => /^[A-Za-z0-9]{48}$/.test(t)

export async function getSubscription(token: string): Promise<Subscription> {
  if (!validToken(token)) return null
  if (MOCK) return { email: 'am••••@example.com', subscribed: true }
  try {
    return await api<{ email: string; subscribed: boolean }>(`/unsubscribe/${token}`)
  } catch {
    return null
  }
}

export async function setSubscription(token: string, subscribe: boolean, reason?: string): Promise<{ ok: boolean; subscribed?: boolean; message?: string }> {
  if (!validToken(token)) return { ok: false, message: 'This link is not valid.' }
  if (MOCK) {
    await wait(400)
    return { ok: true, subscribed: subscribe }
  }
  try {
    const r = await api<{ subscribed: boolean }>(subscribe ? `/unsubscribe/${token}/resubscribe` : `/unsubscribe/${token}`, { body: subscribe ? {} : { reason: reason?.slice(0, 250) || null } })
    return { ok: true, subscribed: r.subscribed }
  } catch (e) {
    return { ok: false, message: e instanceof ApiError && e.status < 500 ? e.message : `Something went wrong. Email ${site.email} and we'll remove you by hand.` }
  }
}

/** "Don't have the number?": the API emails the billing address its open invoices. Same answer for any address. */
export async function emailInvoiceLinks(email: string): Promise<{ ok: boolean; message: string }> {
  if (!isEmail(email.trim())) return { ok: false, message: 'That email doesn’t look right.' }
  if (MOCK) {
    await wait(500)
    return { ok: true, message: 'If that address has open invoices, we’ve emailed the list to it. Check your inbox in a minute.' }
  }
  try {
    return { ok: true, message: (await api<{ message: string }>('/invoices/email-links', { body: { email: email.trim() } })).message }
  } catch (e) {
    if (e instanceof ApiError && e.status === 429) return { ok: false, message: 'Too many requests. Please wait a minute and try again.' }
    return { ok: false, message: unavailableInvoice }
  }
}
