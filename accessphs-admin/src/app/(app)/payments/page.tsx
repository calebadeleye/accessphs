import type { Metadata } from 'next'
import { api } from '@/lib/api'
import { can, getMe } from '@/lib/session'
import { Empty, NoAccess, PageHeader, Section } from '@/components/ui/Page'
import { Pagination, Toolbar } from '@/components/ui/Toolbar'
import type { Paged, Payment } from '@/lib/types'
import { PaymentsTable } from '../invoices/PaymentsTable'

export const metadata: Metadata = { title: 'Payments' }

export default async function PaymentsPage({ searchParams }: PageProps<'/payments'>) {
  if (!can(await getMe(), 'billing')) return <NoAccess />
  const sp = await searchParams
  const { data, meta } = await api<Paged<Payment>>('/payments', { query: { q: sp.q as string, status: sp.status as string, page: sp.page as string } })
  return (
    <>
      <PageHeader title="Payments" description="Every Paystack attempt and manually recorded payment. If a client says they paid but the invoice is still open, use “Check with Paystack”." />
      <Section>
        <Toolbar base="/payments" params={sp} placeholder="Reference or payer email" tabs={[['', 'All'], ['success', 'Successful'], ['pending', 'Pending'], ['failed', 'Failed'], ['abandoned', 'Abandoned']]} />
        {data.length ? <PaymentsTable payments={data} showInvoice /> : <Empty title="No payments match" />}
        <Pagination base="/payments" params={sp} meta={meta} />
      </Section>
    </>
  )
}
