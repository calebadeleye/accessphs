import type { Metadata } from 'next'
import { api } from '@/lib/api'
import { can, getMe } from '@/lib/session'
import { NoAccess, PageHeader, Section } from '@/components/ui/Page'
import type { Category, Paged } from '@/lib/types'
import { ProductForm } from '../ProductForm'

export const metadata: Metadata = { title: 'New product' }

export default async function NewProductPage() {
  if (!can(await getMe(), 'content')) return <NoAccess />
  const { data: categories } = await api<Paged<Category>>('/categories', { query: { perPage: 100 } })
  return (
    <>
      <PageHeader back={{ href: '/products', label: 'Products' }} title="New product" />
      <Section>
        <ProductForm categories={categories} />
      </Section>
    </>
  )
}
