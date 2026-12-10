import Image from 'next/image'
import Link from 'next/link'
import { LogOut } from 'lucide-react'
import { logout } from '@/app/(auth)/actions'
import { can } from '@/lib/session'
import type { Me } from '@/lib/types'
import { NavLinks, type NavGroup } from './NavLinks'
import { MobileNav } from './MobileNav'
import { withBase } from '@/lib/paths'

/** Navigation, filtered to the areas the signed-in role can manage. */
function navFor(me: Me): NavGroup[] {
  const groups: NavGroup[] = [
    { label: 'Overview', items: [{ href: '/', label: 'Dashboard', icon: 'home' }] },
    {
      label: 'Sales & support',
      items: [
        ...(can(me, 'leads') ? [{ href: '/leads', label: 'Leads', icon: 'target' as const }] : []),
        ...(can(me, 'conversations') ? [{ href: '/conversations', label: 'Chat inbox', icon: 'chat' as const }] : [])
      ]
    },
    {
      label: 'Email marketing',
      items: can(me, 'campaigns')
        ? [
            { href: '/campaigns', label: 'Campaigns', icon: 'send' as const },
            { href: '/contacts', label: 'Contacts', icon: 'contact' as const },
            { href: '/email-templates', label: 'Templates', icon: 'mail' as const }
          ]
        : []
    },
    {
      label: 'Website',
      items: can(me, 'content')
        ? [
            { href: '/content', label: 'Page content', icon: 'layout' },
            { href: '/products', label: 'Products', icon: 'boxes' },
            { href: '/news', label: 'Newsroom', icon: 'news' },
            { href: '/resources', label: 'Resources', icon: 'file' },
            { href: '/testimonials', label: 'Testimonials', icon: 'quote' }
          ]
        : []
    },
    {
      label: 'Hiring',
      items: can(me, 'hiring')
        ? [
            { href: '/careers', label: 'Jobs', icon: 'briefcase' },
            { href: '/applications', label: 'Applications', icon: 'users' }
          ]
        : []
    },
    {
      label: 'Billing',
      items: can(me, 'billing')
        ? [
            { href: '/invoices', label: 'Invoices', icon: 'receipt' },
            { href: '/clients', label: 'Clients', icon: 'building' },
            { href: '/payments', label: 'Payments', icon: 'card' }
          ]
        : []
    },
    {
      label: 'Admin',
      items: [
        ...(can(me, 'users') ? [{ href: '/users', label: 'Team', icon: 'shield' as const }] : []),
        ...(can(me, 'audit') ? [{ href: '/audit', label: 'Audit log', icon: 'history' as const }] : [])
      ]
    }
  ]
  return groups.filter(g => g.items.length)
}

export function Shell({ me, children }: { me: Me; children: React.ReactNode }) {
  const nav = navFor(me)
  const account = (
    <div className="flex items-center gap-3">
      <Link href="/profile" className="flex min-w-0 flex-1 items-center gap-3 rounded-xl p-1.5 hover:bg-white/10">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gold font-bold text-navy-deep" aria-hidden>
          {me.name.split(/\s+/).map(p => p[0]).slice(0, 2).join('').toUpperCase()}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold">{me.name}</span>
          <span className="block truncate text-xs capitalize text-white/60">{me.role}</span>
        </span>
      </Link>
      <form action={logout}>
        <button type="submit" className="rounded-full p-2 text-white/70 hover:bg-white/10 hover:text-white" aria-label="Sign out" title="Sign out">
          <LogOut className="size-4.5" aria-hidden />
        </button>
      </form>
    </div>
  )

  return (
    <div className="lg:grid lg:min-h-dvh lg:grid-cols-[16rem_1fr]">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2">
        Skip to content
      </a>
      <aside className="sticky top-0 hidden h-dvh flex-col bg-navy text-white lg:flex">
        <Link href="/" className="flex items-center gap-3 px-5 py-5">
          <Image src={withBase('/brand/logo-mark.png')} alt="" width={32} height={32} />
          <span className="font-display font-bold leading-tight">
            Access PHS
            <span className="block text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-gold">Back office</span>
          </span>
        </Link>
        <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 pb-4">
          <NavLinks groups={nav} />
        </nav>
        <div className="border-t border-white/10 p-3">{account}</div>
      </aside>
      <MobileNav account={account}>
        <NavLinks groups={nav} />
      </MobileNav>
      <main id="main" className="min-w-0 px-4 py-6 sm:px-8 sm:py-8">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  )
}
