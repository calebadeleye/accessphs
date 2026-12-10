import type { Metadata } from 'next'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import { api } from '@/lib/api'
import { can, getMe } from '@/lib/session'
import { money } from '@/lib/format'
import { Empty, NoAccess, PageHeader, Section } from '@/components/ui/Page'
import { Pagination, Toolbar } from '@/components/ui/Toolbar'
import type { Invoice, Paged } from '@/lib/types'
import { InvoiceTable } from './InvoiceTable'

export const metadata: Metadata = { title: 'Invoices' }

type Stats = { outstanding: number; overdue: number; collectedThisMonth: number; counts: Record<string, number> }

export default async function InvoicesPage({ searchParams }: PageProps<'/invoices'>) {
  if (!can(await getMe(), 'billing')) return <NoAccess />
  const sp = await searchParams
  const [{ data, meta }, { data: stats }] = await Promise.all([
    api<Paged<Invoice>>('/invoices', { query: { q: sp.q as string, status: sp.status as string, page: sp.page as string } }),
    api<{ data: Stats }>('/invoices/stats')
  ])
  return (
    <>
      <PageHeader
        title="Invoices"
        description="Amounts in naira unless marked otherwise."
        actions={
          <Link className="btn btn-primary" href="/invoices/new">
            <Plus className="size-4" aria-hidden /> New invoice
          </Link>
        }
      />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        {[
          ['Outstanding', stats.outstanding, ''],
          ['Overdue', stats.overdue, stats.overdue ? 'text-alert' : ''],
          ['Collected this month', stats.collectedThisMonth, 'text-ok']
        ].map(([label, value, cls]) => (
          <div key={label as string} className="card p-5">
            <p className="text-sm text-muted">{label}</p>
            <p className={`mt-1 font-display text-2xl font-bold tabular-nums ${cls}`}>{money(value as number)}</p>
          </div>
        ))}
      </div>
      <Section>
        <Toolbar
          base="/invoices"
          params={sp}
          placeholder="Reference or description"
          tabs={[['', 'All'], ['draft', `Drafts (${stats.counts.draft ?? 0})`], ['open', `Open (${stats.counts.open ?? 0})`], ['overdue', 'Overdue'], ['paid', 'Paid'], ['void', 'Void']]}
        />
        {data.length ? <InvoiceTable invoices={data} /> : <Empty title="No invoices match" />}
        <Pagination base="/invoices" params={sp} meta={meta} />
      </Section>
    </>
  )
}
