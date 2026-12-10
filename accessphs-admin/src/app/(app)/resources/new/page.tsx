import type { Metadata } from 'next'
import { can, getMe } from '@/lib/session'
import { NoAccess, PageHeader, Section } from '@/components/ui/Page'
import { ResourceForm } from '../ResourceForm'

export const metadata: Metadata = { title: 'New resource' }

export default async function NewResourcePage() {
  if (!can(await getMe(), 'content')) return <NoAccess />
  return (
    <>
      <PageHeader back={{ href: '/resources', label: 'Resources' }} title="New resource" />
      <Section>
        <ResourceForm />
      </Section>
    </>
  )
}
