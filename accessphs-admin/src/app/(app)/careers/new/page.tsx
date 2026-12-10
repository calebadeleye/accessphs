import type { Metadata } from 'next'
import { can, getMe } from '@/lib/session'
import { NoAccess, PageHeader, Section } from '@/components/ui/Page'
import { CareerForm } from '../CareerForm'

export const metadata: Metadata = { title: 'Post a role' }

export default async function NewCareerPage() {
  if (!can(await getMe(), 'hiring')) return <NoAccess />
  return (
    <>
      <PageHeader back={{ href: '/careers', label: 'Careers' }} title="Post a role" description="Open roles appear on the careers page straight away." />
      <Section>
        <CareerForm />
      </Section>
    </>
  )
}
