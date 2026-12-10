import Link from 'next/link'
import { dateTime, money } from '@/lib/format'
import { StatusBadge } from '@/components/ui/Page'
import { ActionButton } from '@/components/ui/Action'
import type { Payment } from '@/lib/types'
import { reReconcile } from './actions'

export function PaymentsTable({ payments, showInvoice = false }: { payments: Payment[]; showInvoice?: boolean }) {
  return (
    <div className="overflow-x-auto">
      <table className="table">
        <thead>
          <tr>
            <th>Reference</th>
            {showInvoice ? <th>Invoice</th> : null}
            <th className="text-right">Amount</th>
            <th>Method</th>
            <th>Status</th>
            <th>When</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {payments.map(p => (
            <tr key={p.id}>
              <td>
                <span className="font-mono text-xs">{p.reference}</span>
                <span className="block text-xs text-muted">{p.payer_email}</span>
              </td>
              {showInvoice ? (
                <td>
                  {p.invoice ? (
                    <Link className="text-navy underline" href={`/invoices/${p.invoice.id}`}>
                      {p.invoice.reference}
                    </Link>
                  ) : null}
                  <span className="block text-xs text-muted">{p.invoice?.client?.name}</span>
                </td>
              ) : null}
              <td className="whitespace-nowrap text-right tabular-nums">{money(p.amount_minor / 100, p.currency)}</td>
              <td className="capitalize">
                {p.provider === 'manual' ? p.channel ?? 'Manual' : `Paystack${p.channel ? ` · ${p.channel}` : ''}`}
                {p.gateway_response && p.provider === 'manual' ? <span className="block text-xs normal-case text-muted">{p.gateway_response}</span> : null}
              </td>
              <td>
                <StatusBadge status={p.status} />
              </td>
              <td className="whitespace-nowrap text-muted">{dateTime(p.paid_at ?? p.created_at)}</td>
              <td>
                {p.provider === 'paystack' && p.status !== 'success' ? (
                  <ActionButton action={reReconcile.bind(null, p.id)}>Check with Paystack</ActionButton>
                ) : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
