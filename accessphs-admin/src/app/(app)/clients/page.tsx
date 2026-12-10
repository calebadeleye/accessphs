import type { Metadata } from 'next'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import { api } from '@/lib/api'
import { can, getMe } from '@/lib/session'
import { Empty, NoAccess, PageHeader, Section } from '@/components/ui/Page'
import { Pagination, Toolbar } from '@/components/ui/Toolbar'
import type { Client, Paged } from '@/lib/types'

export const metadata: Metadata = { title: 'Clients' }

export default async function ClientsPage({ searchParams }: PageProps<'/clients'>) {
  if (!can(await getMe(), 'billing')) return <NoAccess />
  const sp = await searchParams
  const { data, meta } = await api<Paged<Client>>('/clients', { query: { q: sp.q as string, page: sp.page as string } })
  return (
    <>
      <PageHeader
        title="Clients"
        description="Facilities and organisations you invoice."
        actions={
          <Link className="btn btn-primary" href="/clients/new">
            <Plus className="size-4" aria-hidden /> New client
          </Link>
        }
      />
      <Section>
        <Toolbar base="/clients" params={sp} placeholder="Search clients" />
        {data.length ? (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Contact</th>
                  <th>Invoices</th>
                </tr>
              </thead>
              <tbody>
                {data.map(c => (
                  <tr key={c.id}>
                    <td>
                      <Link className="font-semibold text-navy hover:underline" href={`/clients/${c.id}`}>
                        {c.name}
                      </Link>
                      <span className="block text-xs text-muted">{c.billing_email}</span>
                    </td>
                    <td>{c.contact_name ?? '—'}</td>
                    <td>{c.invoices_count ?? 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty title="No clients yet" />
        )}
        <Pagination base="/clients" params={sp} meta={meta} />
      </Section>
    </>
  )
}
