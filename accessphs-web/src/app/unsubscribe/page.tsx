import type { Metadata } from 'next'
import { Suspense } from 'react'
import { site } from '@/lib/site'
import { getSubscription } from '@/lib/actions'
import { UnsubscribeForm } from '@/components/forms/UnsubscribeForm'

export const metadata: Metadata = {
  title: 'Email preferences',
  robots: { index: false, follow: false }
}

async function Preferences({ searchParams }: { searchParams: PageProps<'/unsubscribe'>['searchParams'] }) {
  const sp = await searchParams
  const token = typeof sp.token === 'string' ? sp.token : ''
  const sub = await getSubscription(token)
  if (!sub) {
    return (
      <p className="mt-6 text-lg text-muted">
        This link has expired or isn’t complete. Email <a className="font-semibold text-ink underline" href={`mailto:${site.email}?subject=Unsubscribe`}>{site.email}</a> with the subject “Unsubscribe” and we’ll remove you.
      </p>
    )
  }
  return <UnsubscribeForm token={token} email={sub.email} subscribed={sub.subscribed} />
}

export default function UnsubscribePage({ searchParams }: PageProps<'/unsubscribe'>) {
  return (
    <section className="container-page max-w-2xl py-20 sm:py-28">
      <p className="eyebrow">Email preferences</p>
      <h1 className="mt-5 text-4xl font-extrabold sm:text-5xl">
        Your inbox, <span className="accent-word">your choice.</span>
      </h1>
      <Suspense fallback={<p className="mt-6 text-lg text-muted">Loading…</p>}>
        <Preferences searchParams={searchParams} />
      </Suspense>
    </section>
  )
}
