import { Shell } from '@/components/Shell'
import { getMe } from '@/lib/session'

/** Everything inside requires a signed-in, active staff member (getMe redirects otherwise). */
export default async function AppLayout({ children }: LayoutProps<'/'>) {
  const me = await getMe()
  return <Shell me={me}>{children}</Shell>
}
