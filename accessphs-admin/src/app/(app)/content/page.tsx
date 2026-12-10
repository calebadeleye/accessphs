import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowDown, ArrowUp, ExternalLink } from 'lucide-react'
import { api } from '@/lib/api'
import { can, getMe } from '@/lib/session'
import { Empty, NoAccess, PageHeader, Section, StatusBadge } from '@/components/ui/Page'
import { ActionButton } from '@/components/ui/Action'
import { Field, Form, Submit } from '@/components/ui/Form'
import { ImageField } from '@/components/ui/ImageField'
import type { CollectionItem } from '@/lib/types'
import { COLLECTIONS, isCollection, type CollectionKey, type FieldDef } from './collections'
import { addItem, deleteItem, reorder, saveItem } from './actions'

export const metadata: Metadata = { title: 'Page content' }

function Inputs({ fields, values, prefix }: { fields: FieldDef[]; values?: Record<string, string | null>; prefix: string }) {
  return (
    <>
      {fields.map(f =>
        f.type === 'image' ? (
          <ImageField key={f.key} id={`${prefix}-${f.key}`} name={f.key} label={f.label} defaultValue={values?.[f.key]} />
        ) : (
          <Field key={f.key} name={f.key} label={f.label} className={f.type === 'textarea' ? 'sm:col-span-2' : ''}>
            {f.type === 'textarea' ? (
              <textarea className="field" rows={3} maxLength={f.max} defaultValue={values?.[f.key] ?? ''} />
            ) : f.type === 'select' ? (
              <select className="field" defaultValue={values?.[f.key] ?? f.options?.[0][0]}>
                {f.options?.map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            ) : (
              <input className="field" maxLength={f.max} defaultValue={values?.[f.key] ?? ''} />
            )}
          </Field>
        )
      )}
    </>
  )
}

export default async function ContentPage({ searchParams }: PageProps<'/content'>) {
  if (!can(await getMe(), 'content')) return <NoAccess />
  const sp = await searchParams
  const key: CollectionKey = typeof sp.list === 'string' && isCollection(sp.list) ? sp.list : 'stats'
  const def = COLLECTIONS[key]
  const { data: items } = await api<{ data: CollectionItem[] }>(`/collections/${key}`)
  const ids = items.map(i => i.id)
  const swap = (i: number, j: number) => {
    const next = [...ids]
    ;[next[i], next[j]] = [next[j], next[i]]
    return next
  }

  return (
    <>
      <PageHeader
        title="Page content"
        description="Short lists shown across the website. Changes go live within seconds."
        actions={
          <a className="btn btn-secondary" href={process.env.NEXT_PUBLIC_SITE_URL} target="_blank" rel="noreferrer">
            View website <ExternalLink className="size-4" aria-hidden />
          </a>
        }
      />
      <nav aria-label="Lists" className="mb-5 flex flex-wrap gap-2">
        {Object.entries(COLLECTIONS).map(([k, c]) => (
          <Link key={k} href={`/content?list=${k}`} aria-current={k === key ? 'page' : undefined} className={`rounded-full px-3.5 py-1.5 text-sm font-semibold ${k === key ? 'bg-navy text-white' : 'bg-white text-ink-soft hover:bg-hover'}`}>
            {c.label}
          </Link>
        ))}
      </nav>
      <p className="mb-4 text-sm text-muted">{def.where}</p>

      <div className="grid gap-4">
        {items.length ? (
          items.map((item, i) => (
            <Section
              key={item.id}
              title={`${i + 1}. ${item.fields[def.title] ?? 'Untitled'}`}
              actions={
                <div className="flex items-center gap-1.5">
                  {!item.published ? <StatusBadge status="draft" label="Hidden" /> : null}
                  {i > 0 ? (
                    <ActionButton action={reorder.bind(null, key, swap(i, i - 1))}>
                      <ArrowUp className="size-4" aria-hidden /> <span className="sr-only">Move up</span>
                    </ActionButton>
                  ) : null}
                  {i < items.length - 1 ? (
                    <ActionButton action={reorder.bind(null, key, swap(i, i + 1))}>
                      <ArrowDown className="size-4" aria-hidden /> <span className="sr-only">Move down</span>
                    </ActionButton>
                  ) : null}
                  <ActionButton variant="danger" action={deleteItem.bind(null, key, item.id)} confirm={{ title: 'Delete this item?', body: 'It disappears from the website. This cannot be undone.' }} confirmLabel="Delete">
                    Delete
                  </ActionButton>
                </div>
              }
            >
              <Form action={saveItem.bind(null, key, item.id)} className="grid gap-4 p-5 sm:grid-cols-2">
                <Inputs fields={def.fields} values={item.fields} prefix={`i${item.id}`} />
                <label className="flex items-center gap-2 text-sm font-medium sm:col-span-2">
                  <input type="checkbox" name="published" defaultChecked={item.published} className="size-4 accent-navy" /> Show on website
                </label>
                <div className="sm:col-span-2">
                  <Submit className="btn btn-secondary">Save</Submit>
                </div>
              </Form>
            </Section>
          ))
        ) : (
          <Section>
            <Empty title="Nothing in this list yet" />
          </Section>
        )}
        <Section title={`Add to ${def.label.toLowerCase()}`}>
          <Form action={addItem.bind(null, key)} className="grid gap-4 p-5 sm:grid-cols-2" resetOnSuccess>
            <Inputs fields={def.fields} prefix="new" />
            <div className="sm:col-span-2">
              <Submit>Add</Submit>
            </div>
          </Form>
        </Section>
      </div>
    </>
  )
}
