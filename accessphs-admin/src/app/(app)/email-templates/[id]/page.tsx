import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { api, ApiError } from '@/lib/api'
import { can, getMe } from '@/lib/session'
import { NoAccess, PageHeader, Section } from '@/components/ui/Page'
import { ActionButton } from '@/components/ui/Action'
import type { EmailTemplate, One } from '@/lib/types'
import { TemplateForm } from '../TemplateForm'
import { deleteTemplate } from '../actions'

export const metadata: Metadata = { title: 'Edit template' }

export default async function EditTemplatePage({ params }: PageProps<'/email-templates/[id]'>) {
  if (!can(await getMe(), 'campaigns')) return <NoAccess />
  const { id } = await params
  let t: EmailTemplate
  try {
    t = (await api<One<EmailTemplate>>(`/email-templates/${id}`)).data
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) notFound()
    throw e
  }
  return (
    <>
      <PageHeader
        back={{ href: '/email-templates', label: 'Templates' }}
        title={t.name}
        description="Changes here don’t affect campaigns already created from this template."
        actions={
          <ActionButton action={deleteTemplate.bind(null, t.id)} size="md" variant="danger" confirm={{ title: 'Delete this template?' }} confirmLabel="Delete">
            Delete
          </ActionButton>
        }
      />
      <Section>
        <TemplateForm t={t} />
      </Section>
    </>
  )
}
