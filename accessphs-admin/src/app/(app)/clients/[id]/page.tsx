import type { Metadata } from 'next'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import { api } from '@/lib/api'
import { can, getMe } from '@/lib/session'
import { Empty, NoAccess, PageHeader, Section } from '@/components/ui/Page'
import type { Client, Invoice, One, Paged } from '@/lib/types'
import { ClientForm } from '../ClientForm'
import { InvoiceTable } from '../../invoices/InvoiceTable'

export const metadata: Metadata = { title: 'Client' }

export default async function ClientPage({ params }: PageProps<'/clients/[id]'>) {
  if (!can(await getMe(), 'billing')) return <NoAccess />
  const { id } = await params
  const [{ data: client }, invoices] = await Promise.all([api<One<Client>>(`/clients/${id}`), api<Paged<Invoice>>('/invoices', { query: { client: id, perPage: 50 } })])
  return (
    <>
      <PageHeader
        back={{ href: '/clients', label: 'Clients' }}
        title={client.name}
        actions={
          <Link className="btn btn-primary" href={`/invoices/new?client=${client.id}`}>
            <Plus className="size-4" aria-hidden /> New invoice
          </Link>
        }
      />
      <div className="grid gap-6">
        <Section title={`Invoices (${invoices.meta.total})`}>{invoices.data.length ? <InvoiceTable invoices={invoices.data} showClient={false} /> : <Empty title="No invoices yet" />}</Section>
        <Section title="Details">
          <ClientForm client={client} />
        </Section>
      </div>
    </>
  )
}
