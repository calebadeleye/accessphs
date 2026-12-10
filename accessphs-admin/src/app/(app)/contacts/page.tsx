import type { Metadata } from 'next'
import Link from 'next/link'
import { ListChecks, Upload } from 'lucide-react'
import { api } from '@/lib/api'
import { can, getMe } from '@/lib/session'
import { date } from '@/lib/format'
import { Badge, Empty, NoAccess, PageHeader, Section, StatusBadge } from '@/components/ui/Page'
import { hrefWith, Pagination, Toolbar } from '@/components/ui/Toolbar'
import { Field, Form, Submit } from '@/components/ui/Form'
import { ActionButton } from '@/components/ui/Action'
import type { Contact, ContactList, ContactStats, One, Paged } from '@/lib/types'
import { addContact, deleteContact, unsubscribeContact, updateContact } from './actions'
import { ContactFields } from './ContactFields'

export const metadata: Metadata = { title: 'Contacts' }

export default async function ContactsPage({ searchParams }: PageProps<'/contacts'>) {
  if (!can(await getMe(), 'campaigns')) return <NoAccess />
  const sp = await searchParams
  const [{ data, meta }, stats, lists] = await Promise.all([
    api<Paged<Contact>>('/contacts', { query: { q: sp.q as string, status: sp.status as string, list: sp.list as string, tag: sp.tag as string, page: sp.page as string } }),
    api<One<ContactStats>>('/contacts/stats'),
    api<{ data: ContactList[] }>('/contact-lists', { query: { all: 1 } })
  ])
  const filterList = lists.data.find(l => String(l.id) === sp.list)
  return (
    <>
      <PageHeader
        title="Contacts"
        description="People who agreed to receive email from Access PHS. Unsubscribed people stay here so they are never emailed again."
        actions={
          <>
            <Link className="btn btn-secondary" href="/contacts/lists">
              <ListChecks className="size-4" aria-hidden /> Lists
            </Link>
            <Link className="btn btn-primary" href="/contacts/import">
              <Upload className="size-4" aria-hidden /> Import CSV
            </Link>
          </>
        }
      />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        {(
          [
            ['Subscribed', stats.data.subscribed],
            ['Unsubscribed', stats.data.unsubscribed],
            ['Bounced', stats.data.bounced]
          ] as const
        ).map(([label, n]) => (
          <div key={label} className="card p-4">
            <p className="text-sm text-muted">{label}</p>
            <p className="mt-1 text-2xl font-bold">{n.toLocaleString()}</p>
          </div>
        ))}
      </div>
      <details className="card mb-6">
        <summary className="cursor-pointer px-5 py-3.5 font-bold">Add one contact</summary>
        <Form action={addContact} className="grid gap-4 border-t border-line p-5 sm:grid-cols-2" resetOnSuccess>
          <Field name="email" label="Email">
            <input className="field" type="email" required />
          </Field>
          <Field name="name" label="Name">
            <input className="field" />
          </Field>
          <Field name="organisation" label="Organisation">
            <input className="field" />
          </Field>
          <Field name="consent_note" label="How did they agree to receive email?" hint="Required. e.g. “Asked for updates at the Abuja health summit”.">
            <input className="field" required />
          </Field>
          <div className="grid gap-4 sm:col-span-2">
            <ContactFields lists={lists.data} idPrefix="new" />
          </div>
          <div className="sm:col-span-2">
            <Submit>Add contact</Submit>
          </div>
        </Form>
      </details>
      <Section>
        <Toolbar
          base="/contacts"
          params={sp}
          placeholder="Search name, email, organisation"
          tabs={[
            ['', 'All'],
            ['subscribed', 'Subscribed'],
            ['unsubscribed', 'Unsubscribed'],
            ['bounced', 'Bounced']
          ]}
        />
        {filterList || sp.tag ? (
          <p className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-2.5 text-sm">
            Showing {filterList ? <Badge tone="info">list: {filterList.name}</Badge> : null} {sp.tag ? <Badge tone="info">tag: {sp.tag}</Badge> : null}
            <Link className="font-semibold text-navy underline" href={hrefWith('/contacts', sp, { list: undefined, tag: undefined })}>
              Clear
            </Link>
          </p>
        ) : null}
        {data.length ? (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Contact</th>
                  <th>Status</th>
                  <th>Lists and tags</th>
                  <th>Consent</th>
                  <th>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.map(c => (
                  <tr key={c.id}>
                    <td>
                      <span className="font-semibold">{c.name || c.email}</span>
                      <span className="block text-xs text-muted">
                        {c.name ? c.email : null}
                        {c.organisation ? `${c.name ? ' · ' : ''}${c.organisation}` : null}
                      </span>
                    </td>
                    <td>
                      <StatusBadge status={c.status} />
                      {c.unsubscribe_reason ? <span className="block max-w-48 truncate text-xs text-muted" title={c.unsubscribe_reason}>{c.unsubscribe_reason}</span> : null}
                    </td>
                    <td>
                      <div className="flex max-w-xs flex-wrap gap-1">
                        {c.lists.map(l => (
                          <Link key={l.id} href={hrefWith('/contacts', sp, { list: l.id })}>
                            <Badge tone="info">{l.name}</Badge>
                          </Link>
                        ))}
                        {(c.tags ?? []).map(t => (
                          <Link key={t} href={hrefWith('/contacts', sp, { tag: t })}>
                            <Badge>{t}</Badge>
                          </Link>
                        ))}
                      </div>
                    </td>
                    <td className="text-xs text-muted">
                      <span className="block">{{ manual: 'Added by staff', import: 'Imported', website: 'Website sign-up' }[c.source]}, {date(c.consent_at)}</span>
                      {c.consent_note ? <span className="block max-w-56 truncate" title={c.consent_note}>{c.consent_note}</span> : null}
                    </td>
                    <td>
                      <div className="flex justify-end gap-2">
                        <ActionButton
                          action={updateContact.bind(null, c.id)}
                          confirm={{ title: `Edit ${c.email}` }}
                          confirmLabel="Save"
                          fields={
                            <>
                              <div>
                                <label className="label" htmlFor={`n-${c.id}`}>
                                  Name
                                </label>
                                <input id={`n-${c.id}`} name="name" className="field" defaultValue={c.name ?? ''} />
                              </div>
                              <div>
                                <label className="label" htmlFor={`o-${c.id}`}>
                                  Organisation
                                </label>
                                <input id={`o-${c.id}`} name="organisation" className="field" defaultValue={c.organisation ?? ''} />
                              </div>
                              <ContactFields lists={lists.data} tags={c.tags ?? []} inLists={c.lists.map(l => l.id)} idPrefix={`c${c.id}`} />
                            </>
                          }
                        >
                          Edit
                        </ActionButton>
                        {c.status === 'subscribed' ? (
                          <ActionButton action={unsubscribeContact.bind(null, c.id)} confirm={{ title: `Unsubscribe ${c.email}?`, body: 'Use this when someone asks by phone or email. Only they can re-subscribe, from the link in an email.' }} confirmLabel="Unsubscribe">
                            Unsubscribe
                          </ActionButton>
                        ) : null}
                        <ActionButton
                          action={deleteContact.bind(null, c.id)}
                          variant="danger"
                          confirm={{
                            title: `Delete ${c.email}?`,
                            body: 'Only for a request to erase their data. Once deleted they are no longer on the do-not-email list, so a future import could add them again. To stop emails, unsubscribe them instead.'
                          }}
                          confirmLabel="Delete permanently"
                        >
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
          <Empty title="No contacts">Import a CSV, add people one at a time, or let them sign up through the website contact form.</Empty>
        )}
        <Pagination base="/contacts" params={sp} meta={meta} />
      </Section>
    </>
  )
}
