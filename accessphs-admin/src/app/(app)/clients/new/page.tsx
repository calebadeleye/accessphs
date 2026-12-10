import type { Metadata } from 'next'
import { can, getMe } from '@/lib/session'
import { NoAccess, PageHeader, Section } from '@/components/ui/Page'
import { ClientForm } from '../ClientForm'

export const metadata: Metadata = { title: 'New client' }

export default async function NewClientPage() {
  if (!can(await getMe(), 'billing')) return <NoAccess />
  return (
    <>
      <PageHeader back={{ href: '/clients', label: 'Clients' }} title="New client" />
      <Section>
        <ClientForm />
      </Section>
    </>
  )
}
