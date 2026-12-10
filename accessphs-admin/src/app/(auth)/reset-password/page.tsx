import type { Metadata } from 'next'
import { SetPasswordForm } from '@/components/SetPasswordForm'

export const metadata: Metadata = { title: 'Choose a new password' }

export default async function ResetPasswordPage({ searchParams }: PageProps<'/reset-password'>) {
  const sp = await searchParams
  return (
    <>
      <h2 className="text-3xl font-bold">Choose a new password</h2>
      <SetPasswordForm token={String(sp.token ?? '')} email={String(sp.email ?? '')} cta="Save new password" />
    </>
  )
}
