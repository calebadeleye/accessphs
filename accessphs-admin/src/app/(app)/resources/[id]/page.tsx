import type { Metadata } from 'next'
import { api } from '@/lib/api'
import { can, getMe } from '@/lib/session'
import { dateTime } from '@/lib/format'
import { Empty, NoAccess, PageHeader, Section } from '@/components/ui/Page'
import { ActionButton } from '@/components/ui/Action'
import { Pagination } from '@/components/ui/Toolbar'
import type { One, Paged, Resource } from '@/lib/types'
import { ResourceForm } from '../ResourceForm'
import { deleteResource, unpublishResource } from '../actions'

export const metadata: Metadata = { title: 'Resource' }

type DownloadRequest = { id: number; email: string; name: string | null; organisation: string | null; created_at: string }

export default async function ResourcePage({ params, searchParams }: PageProps<'/resources/[id]'>) {
  if (!can(await getMe(), 'content')) return <NoAccess />
  const [{ id }, sp] = await Promise.all([params, searchParams])
  const [{ data: resource }, downloads] = await Promise.all([
    api<One<Resource>>(`/resources/${id}`),
    api<Paged<DownloadRequest>>(`/resources/${id}/downloads`, { query: { page: sp.page as string } })
  ])
  return (
    <>
      <PageHeader
        back={{ href: '/resources', label: 'Resources' }}
        title={resource.title}
        description={resource.file_path ? 'File stored privately; the website serves it through a signed link.' : resource.file_url ? `Links to ${resource.file_url}` : 'No file attached yet.'}
        actions={
          <>
            {resource.published ? (
              <ActionButton size="md" action={unpublishResource.bind(null, resource.id)}>
                Take off website
              </ActionButton>
            ) : null}
            <ActionButton size="md" variant="danger" action={deleteResource.bind(null, resource.id)} confirm={{ title: 'Delete this resource?', body: 'The file and its download history are removed.' }} confirmLabel="Delete">
              Delete
            </ActionButton>
          </>
        }
      />
      <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <Section>
          <ResourceForm resource={resource} />
        </Section>
        <Section title={`Download requests (${downloads.meta.total})`}>
          {downloads.data.length ? (
            <ul className="divide-y divide-line">
              {downloads.data.map(d => (
                <li key={d.id} className="px-5 py-3 text-sm">
                  <a className="font-semibold text-navy hover:underline" href={`mailto:${d.email}`}>
                    {d.name || d.email}
                  </a>
                  <span className="block text-muted">
                    {[d.organisation, d.name ? d.email : null].filter(Boolean).join(' · ')} · {dateTime(d.created_at)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <Empty title="No requests yet">{resource.access === 'OPEN' ? 'Open resources download without a form.' : 'Requests appear here, and as leads.'}</Empty>
          )}
          <Pagination base={`/resources/${resource.id}`} params={sp} meta={downloads.meta} />
        </Section>
      </div>
    </>
  )
}
