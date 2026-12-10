import type { Metadata } from 'next'
import { SetPasswordForm } from '@/components/SetPasswordForm'

export const metadata: Metadata = { title: 'Accept invite' }

export default async function AcceptInvitePage({ searchParams }: PageProps<'/accept-invite'>) {
  const sp = await searchParams
  return (
    <>
      <h2 className="text-3xl font-bold">Welcome to the back office</h2>
      <p className="mt-2 text-muted">Choose a password to finish setting up your account.</p>
      <SetPasswordForm token={String(sp.token ?? '')} email={String(sp.email ?? '')} cta="Set password" />
    </>
  )
}
