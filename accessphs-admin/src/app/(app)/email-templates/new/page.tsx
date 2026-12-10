import type { Metadata } from 'next'
import { can, getMe } from '@/lib/session'
import { NoAccess, PageHeader, Section } from '@/components/ui/Page'
import { TemplateForm } from '../TemplateForm'

export const metadata: Metadata = { title: 'New template' }

export default async function NewTemplatePage() {
  if (!can(await getMe(), 'campaigns')) return <NoAccess />
  return (
    <>
      <PageHeader back={{ href: '/email-templates', label: 'Templates' }} title="New template" />
      <Section>
        <TemplateForm />
      </Section>
    </>
  )
}
