'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Boxes, Briefcase, Building2, CreditCard, FileText, History, Home, LayoutTemplate, MessagesSquare,
  Newspaper, Quote, Receipt, ShieldCheck, Target, Users, Send, Contact, Mail
} from 'lucide-react'

const icons = {
  home: Home, target: Target, chat: MessagesSquare, layout: LayoutTemplate, boxes: Boxes, news: Newspaper,
  file: FileText, quote: Quote, briefcase: Briefcase, users: Users, receipt: Receipt, building: Building2,
  card: CreditCard, shield: ShieldCheck, history: History, send: Send, contact: Contact, mail: Mail
}

export type NavItem = { href: string; label: string; icon: keyof typeof icons }
export type NavGroup = { label: string; items: NavItem[] }

export function NavLinks({ groups }: { groups: NavGroup[] }) {
  const path = usePathname()
  return (
    <div className="grid gap-5">
      {groups.map(g => (
        <div key={g.label}>
          <p className="px-3 pb-1.5 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-white/45">{g.label}</p>
          <ul className="grid gap-0.5">
            {g.items.map(item => {
              const Icon = icons[item.icon]
              const active = item.href === '/' ? path === '/' : path === item.href || path.startsWith(item.href + '/')
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium ${
                      active ? 'bg-white text-navy' : 'text-white/80 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon className={`size-4.5 ${active ? 'text-navy' : 'text-white/60'}`} aria-hidden />
                    {item.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </div>
  )
}
