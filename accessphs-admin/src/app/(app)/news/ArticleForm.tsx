import { Field, Form, Submit } from '@/components/ui/Form'
import { ImageField } from '@/components/ui/ImageField'
import { toDateTimeInput } from '@/lib/format'
import type { Article } from '@/lib/types'
import { saveArticle } from './actions'

export function ArticleForm({ article }: { article?: Article }) {
  return (
    <Form action={saveArticle.bind(null, article?.id ?? null)} className="grid gap-5 p-5 sm:grid-cols-2">
      <Field name="title" label="Headline" className="sm:col-span-2">
        <input className="field text-lg font-semibold" defaultValue={article?.title} maxLength={200} required />
      </Field>
      <Field name="slug" label="URL slug" hint="accessphs.com/newsroom/<slug>">
        <input className="field" defaultValue={article?.slug} pattern="[a-z0-9-]+" required />
      </Field>
      <Field name="category" label="Category">
        <input className="field" list="news-categories" defaultValue={article?.category ?? 'Product'} required />
      </Field>
      <datalist id="news-categories">
        <option value="Product" />
        <option value="Rollout" />
        <option value="Engineering" />
        <option value="Company" />
      </datalist>
      <Field name="author" label="Author">
        <input className="field" defaultValue={article?.author ?? 'Communications'} required />
      </Field>
      <Field name="tags" label="Tags" hint="Comma-separated.">
        <input className="field" defaultValue={article?.tags.join(', ')} />
      </Field>
      <Field name="body" label="Article" hint="Plain text. Leave a blank line between paragraphs." className="sm:col-span-2">
        <textarea className="field font-[inherit]" rows={16} defaultValue={article?.body} required />
      </Field>
      <ImageField id="photo_url" name="photo_url" label="Main photo" defaultValue={article?.photo_url} />
      <ImageField id="og_image" name="og_image" label="Social share image (optional)" defaultValue={article?.og_image} />
      <Field name="meta_title" label="Search title (optional)" hint="Up to 70 characters; defaults to the headline.">
        <input className="field" maxLength={70} defaultValue={article?.meta_title ?? ''} />
      </Field>
      <Field name="meta_description" label="Search description (optional)" hint="Up to 320 characters.">
        <textarea className="field" rows={2} maxLength={320} defaultValue={article?.meta_description ?? ''} />
      </Field>
      <fieldset className="grid gap-4 rounded-xl border border-line p-4 sm:col-span-2 sm:grid-cols-2">
        <legend className="px-1 text-sm font-bold">Publishing</legend>
        <Field name="status" label="Status">
          <select className="field" defaultValue={article?.status ?? 'DRAFT'}>
            <option value="DRAFT">Draft (not on website)</option>
            <option value="PUBLISHED">Published</option>
          </select>
        </Field>
        <Field name="published_at" label="Publish date (Lagos time)" hint="Leave empty to publish now. A future date schedules it.">
          <input className="field" type="datetime-local" defaultValue={toDateTimeInput(article?.published_at)} />
        </Field>
      </fieldset>
      <div className="sm:col-span-2">
        <Submit>{article ? 'Save article' : 'Create article'}</Submit>
      </div>
    </Form>
  )
}
