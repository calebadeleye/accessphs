import { Field, Form, Submit } from '@/components/ui/Form'
import { ImageField } from '@/components/ui/ImageField'
import type { Category, Product } from '@/lib/types'
import { saveProduct } from './actions'

export function ProductForm({ product, categories }: { product?: Product; categories: Category[] }) {
  return (
    <Form action={saveProduct.bind(null, product?.id ?? null)} className="grid gap-5 p-5 sm:grid-cols-2">
      <Field name="name" label="Name">
        <input className="field" defaultValue={product?.name} required />
      </Field>
      <Field name="slug" label="URL slug" hint="accessphs.com/products/<slug>. Changing it breaks old links.">
        <input className="field" defaultValue={product?.slug} pattern="[a-z0-9-]+" required />
      </Field>
      <Field name="chip" label="Chip (2–4 letters)">
        <input className="field" defaultValue={product?.chip} maxLength={4} required />
      </Field>
      <Field name="product_category_id" label="Category">
        <select className="field" defaultValue={product?.product_category_id ?? categories[0]?.id}>
          {categories.map(c => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </Field>
      <Field name="status" label="Status">
        <select className="field" defaultValue={product?.status ?? 'live'}>
          <option value="live">Live</option>
          <option value="beta">Beta</option>
          <option value="coming_soon">Coming soon</option>
        </select>
      </Field>
      <Field name="sort" label="Order" hint="Lower numbers show first.">
        <input className="field" type="number" min={0} defaultValue={product?.sort ?? 0} />
      </Field>
      <Field name="deployment" label="Deployment">
        <input className="field" defaultValue={product?.deployment ?? 'Cloud'} />
      </Field>
      <Field name="price" label="Price label">
        <input className="field" defaultValue={product?.price ?? 'Contact sales'} />
      </Field>
      <Field name="description" label="Description" className="sm:col-span-2">
        <textarea className="field" rows={3} defaultValue={product?.description} required />
      </Field>
      <Field name="features" label="Key features" hint="One per line." className="sm:col-span-2">
        <textarea className="field" rows={5} defaultValue={product?.features.join('\n')} />
      </Field>
      <ImageField id="logo_url" name="logo_url" label="Logo" defaultValue={product?.logo_url} />
      <ImageField id="banner_url" name="banner_url" label="Banner" defaultValue={product?.banner_url} />
      <Field name="screenshots" label="Screenshot URLs" hint="One per line." className="sm:col-span-2">
        <textarea className="field" rows={3} defaultValue={product?.screenshots.join('\n')} />
      </Field>
      <Field name="video_url" label="Video URL">
        <input className="field" type="url" defaultValue={product?.video_url ?? ''} />
      </Field>
      <label className="flex items-center gap-2 self-end pb-2 text-sm font-medium">
        <input type="checkbox" name="published" defaultChecked={product?.published ?? true} className="size-4 accent-navy" /> Show on website
      </label>
      <div className="sm:col-span-2">
        <Submit>{product ? 'Save product' : 'Create product'}</Submit>
      </div>
    </Form>
  )
}
