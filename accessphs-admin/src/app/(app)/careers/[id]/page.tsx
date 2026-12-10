import type { Metadata } from 'next'
import Link from 'next/link'
import { api } from '@/lib/api'
import { can, getMe } from '@/lib/session'
import { NoAccess, PageHeader, Section } from '@/components/ui/Page'
import { ActionButton } from '@/components/ui/Action'
import type { Career, One } from '@/lib/types'
import { CareerForm } from '../CareerForm'
import { closeCareer } from '../actions'

export const metadata: Metadata = { title: 'Role' }

export default async function CareerPage({ params }: PageProps<'/careers/[id]'>) {
  if (!can(await getMe(), 'hiring')) return <NoAccess />
  const { id } = await params
  const { data: career } = await api<One<Career>>(`/careers/${id}`)
  return (
    <>
      <PageHeader
        back={{ href: '/careers', label: 'Careers' }}
        title={career.role}
        actions={
          <>
            <Link className="btn btn-secondary" href={`/applications?career=${career.id}&status=all`}>
              Applications ({career.applications_count ?? 0})
            </Link>
            {career.status === 'OPEN' ? (
              <ActionButton size="md" variant="danger" action={closeCareer.bind(null, career.id)} confirm={{ title: 'Close this role?', body: 'It stops accepting applications. Existing applications are kept.' }} confirmLabel="Close role">
                Close role
              </ActionButton>
            ) : null}
          </>
        }
      />
      <Section>
        <CareerForm career={career} />
      </Section>
    </>
  )
}
