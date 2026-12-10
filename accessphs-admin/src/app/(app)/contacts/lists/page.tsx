import type { Metadata } from 'next'
import Link from 'next/link'
import { api } from '@/lib/api'
import { can, getMe } from '@/lib/session'
import { Empty, NoAccess, PageHeader, Section } from '@/components/ui/Page'
import { Pagination } from '@/components/ui/Toolbar'
import { Field, Form, Submit } from '@/components/ui/Form'
import { ActionButton } from '@/components/ui/Action'
import type { ContactList, Paged } from '@/lib/types'
import { deleteList, saveList } from '../actions'

export const metadata: Metadata = { title: 'Contact lists' }

export default async function ListsPage({ searchParams }: PageProps<'/contacts/lists'>) {
  if (!can(await getMe(), 'campaigns')) return <NoAccess />
  const sp = await searchParams
  const { data, meta } = await api<Paged<ContactList>>('/contact-lists', { query: { page: sp.page as string } })
  return (
    <>
      <PageHeader back={{ href: '/contacts', label: 'Contacts' }} title="Lists" description="Group contacts (for example “Hospital CEOs” or “Pharmacy customers”) to choose who gets a campaign." />
      <Section title="New list" className="mb-6">
        <Form action={saveList.bind(null, null)} className="grid gap-4 p-5 sm:grid-cols-[1fr_1fr_auto] sm:items-end" resetOnSuccess>
          <Field name="name" label="Name">
            <input className="field" maxLength={80} required />
          </Field>
          <Field name="description" label="Description (optional)">
            <input className="field" maxLength={200} />
          </Field>
          <Submit>Create list</Submit>
        </Form>
      </Section>
      <Section>
        {data.length ? (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>List</th>
                  <th>Subscribed</th>
                  <th>All contacts</th>
                  <th>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.map(l => (
                  <tr key={l.id}>
                    <td>
                      <Link className="font-semibold text-navy hover:underline" href={`/contacts?list=${l.id}`}>
                        {l.name}
                      </Link>
                      {l.description ? <span className="block text-xs text-muted">{l.description}</span> : null}
                    </td>
                    <td>{l.subscribed_count.toLocaleString()}</td>
                    <td>{(l.contacts_count ?? 0).toLocaleString()}</td>
                    <td>
                      <div className="flex justify-end gap-2">
                        <ActionButton
                          action={saveList.bind(null, l.id)}
                          confirm={{ title: 'Rename list' }}
                          confirmLabel="Save"
                          fields={
                            <>
                              <div>
                                <label className="label" htmlFor={`ln-${l.id}`}>
                                  Name
                                </label>
                                <input id={`ln-${l.id}`} name="name" className="field" defaultValue={l.name} maxLength={80} required />
                              </div>
                              <div>
                                <label className="label" htmlFor={`ld-${l.id}`}>
                                  Description
                                </label>
                                <input id={`ld-${l.id}`} name="description" className="field" defaultValue={l.description ?? ''} maxLength={200} />
                              </div>
                            </>
                          }
                        >
                          Rename
                        </ActionButton>
                        <ActionButton action={deleteList.bind(null, l.id)} variant="danger" confirm={{ title: `Delete “${l.name}”?`, body: 'The contacts stay; only the grouping is removed. Draft campaigns that used this list will need a new audience.' }} confirmLabel="Delete list">
                          Delete
                        </ActionButton>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty title="No lists yet" />
        )}
        <Pagination base="/contacts/lists" params={sp} meta={meta} />
      </Section>
    </>
  )
}
