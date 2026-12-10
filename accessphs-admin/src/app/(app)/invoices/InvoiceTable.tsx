import Link from 'next/link'
import { date, money } from '@/lib/format'
import { StatusBadge } from '@/components/ui/Page'
import type { Invoice } from '@/lib/types'

export function InvoiceTable({ invoices, showClient = true }: { invoices: Invoice[]; showClient?: boolean }) {
  const today = new Date().toISOString().slice(0, 10)
  return (
    <div className="overflow-x-auto">
      <table className="table">
        <thead>
          <tr>
            <th>Invoice</th>
            {showClient ? <th>Client</th> : null}
            <th className="text-right">Amount</th>
            <th className="text-right">Due</th>
            <th>Status</th>
            <th>Due date</th>
          </tr>
        </thead>
        <tbody>
          {invoices.map(i => {
            const overdue = i.status === 'open' && i.dueAt < today
            return (
              <tr key={i.id}>
                <td>
                  <Link className="font-semibold text-navy hover:underline" href={`/invoices/${i.id}`}>
                    {i.reference}
                  </Link>
                  <span className="block max-w-72 truncate text-xs text-muted">{i.description}</span>
                </td>
                {showClient ? <td>{i.client?.name}</td> : null}
                <td className="whitespace-nowrap text-right tabular-nums">{money(i.amount, i.currency)}</td>
                <td className="whitespace-nowrap text-right tabular-nums">{i.amountDue ? money(i.amountDue, i.currency) : '—'}</td>
                <td>{overdue && i.displayStatus === 'open' ? <StatusBadge status="overdue" /> : <StatusBadge status={i.displayStatus} />}</td>
                <td className={`whitespace-nowrap ${overdue ? 'font-semibold text-alert' : 'text-muted'}`}>{date(i.dueAt)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
