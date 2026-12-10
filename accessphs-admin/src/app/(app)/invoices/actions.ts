'use server'

import { api } from '@/lib/api'
import { pick, run } from '@/lib/act'
import { lagosToUtc } from '@/lib/format'
import type { FormState } from '@/lib/types'

export async function saveInvoice(id: string | null, _prev: FormState, fd: FormData) {
  const body = pick(fd, ['client_id', 'description', 'currency', 'amount', 'issued_at', 'due_at', 'pay_by'], ['pay_by'])
  // On a new invoice an empty expiry means "use the default window", which the API applies only when the key is absent.
  if (!id && body.pay_by === null) delete body.pay_by
  return id
    ? run(() => api(`/invoices/${id}`, { method: 'PUT', body }), { success: 'Saved.' })
    : run(() => api<{ data: { id: string } }>('/invoices', { body }), { redirectTo: r => `/invoices/${(r as { data: { id: string } }).data.id}` })
}

export async function sendInvoice(id: string, _prev: FormState) {
  return run(() => api(`/invoices/${id}/actions/send`, { method: 'POST' }), { success: 'Invoice emailed to the client.' })
}

export async function remindInvoice(id: string, _prev: FormState) {
  return run(() => api(`/invoices/${id}/actions/send-reminder`, { method: 'POST' }), { success: 'Reminder sent.' })
}

export async function markPaid(id: string, _prev: FormState, fd: FormData) {
  const f = pick(fd, ['amount', 'method', 'note', 'paid_at'], ['amount', 'note', 'paid_at'])
  // A date is recorded at midday Lagos time; for this morning that is still ahead, so the API uses "now".
  const paidAt = lagosToUtc(f.paid_at)
  const body = { ...f, paid_at: paidAt && new Date(paidAt).getTime() > Date.now() ? null : paidAt }
  return run(() => api(`/invoices/${id}/actions/mark-paid`, { body }), { success: 'Payment recorded.' })
}

export async function voidInvoice(id: string, _prev: FormState, fd: FormData) {
  return run(() => api(`/invoices/${id}/actions/void`, { body: { reason: String(fd.get('reason') ?? '').trim() } }), { success: 'Invoice voided.' })
}

export async function reReconcile(id: string, _prev: FormState) {
  return run(() => api(`/payments/${id}/actions/re-reconcile`, { method: 'POST' }), { success: 'Checked with Paystack.' })
}
