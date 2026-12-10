import type { Metadata } from 'next'
import { ExternalLink } from 'lucide-react'
import { api } from '@/lib/api'
import { can, getMe } from '@/lib/session'
import { NoAccess, PageHeader, Section } from '@/components/ui/Page'
import { ActionButton } from '@/components/ui/Action'
import type { Category, One, Paged, Product } from '@/lib/types'
import { ProductForm } from '../ProductForm'
import { deleteProduct } from '../actions'

export const metadata: Metadata = { title: 'Edit product' }

export default async function EditProductPage({ params }: PageProps<'/products/[id]'>) {
  if (!can(await getMe(), 'content')) return <NoAccess />
  const { id } = await params
  const [{ data: product }, { data: categories }] = await Promise.all([api<One<Product>>(`/products/${id}`), api<Paged<Category>>('/categories', { query: { perPage: 100 } })])
  return (
    <>
      <PageHeader
        back={{ href: '/products', label: 'Products' }}
        title={product.name}
        actions={
          <>
            <a className="btn btn-secondary" href={`${process.env.NEXT_PUBLIC_SITE_URL}/products/${product.slug}`} target="_blank" rel="noreferrer">
              View on site <ExternalLink className="size-4" aria-hidden />
            </a>
            <ActionButton size="md" variant="danger" action={deleteProduct.bind(null, product.id)} confirm={{ title: `Delete ${product.name}?`, body: 'Its page disappears from the website. To hide it temporarily, untick “Show on website” instead.' }} confirmLabel="Delete">
              Delete
            </ActionButton>
          </>
        }
      />
      <Section>
        <ProductForm product={product} categories={categories} />
      </Section>
    </>
  )
}
