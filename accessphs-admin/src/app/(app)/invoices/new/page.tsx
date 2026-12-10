import type { Metadata } from 'next'
import { api } from '@/lib/api'
import { can, getMe } from '@/lib/session'
import { NoAccess, PageHeader, Section } from '@/components/ui/Page'
import type { Client, Paged } from '@/lib/types'
import { InvoiceForm } from '../InvoiceForm'

export const metadata: Metadata = { title: 'New invoice' }

export default async function NewInvoicePage({ searchParams }: PageProps<'/invoices/new'>) {
  if (!can(await getMe(), 'billing')) return <NoAccess />
  const sp = await searchParams
  const { data: clients } = await api<Paged<Client>>('/clients', { query: { perPage: 100 } })
  return (
    <>
      <PageHeader back={{ href: '/invoices', label: 'Invoices' }} title="New invoice" description="Saved as a draft. Nothing is emailed until you press Send." />
      <Section>
        <InvoiceForm clients={clients} clientId={sp.client as string | undefined} />
      </Section>
    </>
  )
}
