import type { Metadata } from 'next'
import { api } from '@/lib/api'
import { can, getMe } from '@/lib/session'
import { NoAccess, PageHeader, Section } from '@/components/ui/Page'
import { Field, Form, Submit } from '@/components/ui/Form'
import type { ContactList } from '@/lib/types'
import { importContacts } from '../actions'

export const metadata: Metadata = { title: 'Import contacts' }

export default async function ImportPage() {
  if (!can(await getMe(), 'campaigns')) return <NoAccess />
  const lists = await api<{ data: ContactList[] }>('/contact-lists', { query: { all: 1 } })
  return (
    <>
      <PageHeader back={{ href: '/contacts', label: 'Contacts' }} title="Import contacts" description="Upload a CSV exported from a spreadsheet, a sign-up sheet or another tool." />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <Section>
          <Form action={importContacts} className="grid gap-5 p-5">
            <Field name="file" label="CSV file" hint="Up to 5 MB and 20,000 rows.">
              <input className="field" type="file" accept=".csv,text/csv" required />
            </Field>
            <Field name="list_id" label="Add everyone to a list (optional)">
              <select className="field" defaultValue="">
                <option value="">No list</option>
                {lists.data.map(l => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field name="tags" label="Tag everyone (optional)" hint="Separate with commas.">
              <input className="field" placeholder="e.g. expo-2026" />
            </Field>
            <Field name="consent_note" label="How did these people agree to receive email?" hint="Stored with each new contact as the record of consent.">
              <input className="field" placeholder="e.g. Signed the updates sheet at our Lagos expo stand, March 2026" required />
            </Field>
            <label className="flex items-start gap-2 rounded-xl border border-gold/60 bg-gold-wash p-3 text-sm text-gold-ink">
              <input type="checkbox" name="consent_confirmed" className="mt-0.5 size-4 accent-navy" required />
              <span>Everyone in this file agreed to receive marketing email from Access PHS. (Bought or scraped lists are not allowed: they break Nigeria’s data-protection law and get our email blocked.)</span>
            </label>
            <div>
              <Submit pendingText="Importing…">Import</Submit>
            </div>
          </Form>
        </Section>
        <Section title="File format">
          <div className="grid gap-3 p-5 text-sm">
            <p>The first row must be column headings. Only <strong>email</strong> is required; columns can be in any order:</p>
            <pre className="overflow-x-auto rounded-lg bg-hover p-3 font-mono text-xs">{`email,name,organisation,tags
ada@lifeline.ng,Ada Eze,Lifeline Hospital,pharmacy;lagos`}</pre>
            <ul className="list-disc space-y-1 pl-5 text-muted">
              <li>“first name” and “last name” columns also work, as do “company” or “hospital”.</li>
              <li>Separate several tags in one cell with ; or |.</li>
              <li>People already here keep their details; blanks are filled in and tags added.</li>
              <li>Anyone who unsubscribed is skipped and stays unsubscribed.</li>
            </ul>
          </div>
        </Section>
      </div>
    </>
  )
}
