import type { Metadata } from 'next'
import { getMe } from '@/lib/session'
import { PageHeader, Section } from '@/components/ui/Page'
import { TwoFactorPanel } from './TwoFactorPanel'

export const metadata: Metadata = { title: 'Sign-in security' }

export default async function SecurityPage() {
  const me = await getMe()
  return (
    <>
      <PageHeader back={{ href: '/profile', label: 'Your profile' }} title="Sign-in security" />
      {me.twoFactorSetupRequired ? (
        <p role="alert" className="mb-6 rounded-xl border border-gold/60 bg-gold-wash px-4 py-3 text-sm font-medium text-gold-ink">
          Your role requires two-factor sign-in. Set it up below to continue to the back office.
        </p>
      ) : null}
      <Section title="Two-factor sign-in">
        <div className="p-5">
          <TwoFactorPanel enabled={me.twoFactorEnabled} required={me.twoFactorRequired} />
        </div>
      </Section>
    </>
  )
}
