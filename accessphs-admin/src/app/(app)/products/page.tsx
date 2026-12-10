import type { Metadata } from 'next'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import { api } from '@/lib/api'
import { can, getMe } from '@/lib/session'
import { NoAccess, PageHeader, Section, StatusBadge } from '@/components/ui/Page'
import { ActionButton } from '@/components/ui/Action'
import { Field, Form, Submit } from '@/components/ui/Form'
import type { Category, Paged, Product } from '@/lib/types'
import { deleteCategory, saveCategory } from './actions'

export const metadata: Metadata = { title: 'Products' }

export default async function ProductsPage() {
  if (!can(await getMe(), 'content')) return <NoAccess />
  const [{ data: products }, { data: categories }] = await Promise.all([
    api<Paged<Product>>('/products', { query: { perPage: 100 } }),
    api<Paged<Category>>('/categories', { query: { perPage: 100 } })
  ])

  return (
    <>
      <PageHeader
        title="Products"
        description="The product catalogue on the website."
        actions={
          <Link className="btn btn-primary" href="/products/new">
            <Plus className="size-4" aria-hidden /> New product
          </Link>
        }
      />
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Section>
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>On site</th>
                </tr>
              </thead>
              <tbody>
                {products.map(p => (
                  <tr key={p.id}>
                    <td>
                      <Link className="font-semibold text-navy hover:underline" href={`/products/${p.id}`}>
                        {p.name}
                      </Link>
                      <span className="block text-xs text-muted">/products/{p.slug}</span>
                    </td>
                    <td>{p.category?.name}</td>
                    <td>
                      <StatusBadge status={p.status} />
                    </td>
                    <td>{p.published ? <StatusBadge status="published" label="Visible" /> : <StatusBadge status="draft" label="Hidden" />}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
        <Section title="Categories">
          <ul>
            {categories.map(c => (
              <li key={c.id} className="border-b border-line p-4">
                <Form action={saveCategory.bind(null, c.id)} className="grid grid-cols-[1fr_1fr_auto] items-end gap-2" showSuccess={false}>
                  <Field name="name" label="Name">
                    <input className="field" defaultValue={c.name} />
                  </Field>
                  <Field name="slug" label="Slug">
                    <input className="field" defaultValue={c.slug} />
                  </Field>
                  <input type="hidden" name="sort" value={c.sort} />
                  <Submit className="btn btn-secondary btn-sm">Save</Submit>
                </Form>
                <div className="mt-2">
                  <ActionButton variant="danger" action={deleteCategory.bind(null, c.id)} confirm={{ title: `Delete “${c.name}”?`, body: 'Only possible when no products use it.' }} confirmLabel="Delete">
                    Delete
                  </ActionButton>
                </div>
              </li>
            ))}
          </ul>
          <Form action={saveCategory.bind(null, null)} className="grid grid-cols-[1fr_1fr_auto] items-end gap-2 p-4" resetOnSuccess>
            <Field name="name" label="New category">
              <input className="field" />
            </Field>
            <Field name="slug" label="Slug">
              <input className="field" />
            </Field>
            <input type="hidden" name="sort" value={categories.length} />
            <Submit className="btn btn-primary btn-sm">Add</Submit>
          </Form>
        </Section>
      </div>
    </>
  )
}
