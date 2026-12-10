import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { api } from '@/lib/api'
import { getMe } from '@/lib/session'
import { ago, money } from '@/lib/format'
import { PageHeader, Section, StatusBadge } from '@/components/ui/Page'
import type { One } from '@/lib/types'

export const metadata: Metadata = { title: 'Dashboard' }

type Dash = {
  leads?: { new: number; last30Days: number; byStatus: Record<string, number>; recent: { id: string; reference: string; name: string; organisation: string; interest: string; status: string; created_at: string }[] }
  conversations?: { open: number }
  testimonials?: { pending: number }
  applications?: { active: number; last30Days: number; byStage: Record<string, number> }
  billing?: { openInvoices: number; overdueInvoices: number; collectedLast30Days: number }
}

function Tile({ label, value, href, hint, urgent }: { label: string; value: string | number; href: string; hint?: string; urgent?: boolean }) {
  return (
    <Link href={href} className="card group flex flex-col justify-between p-5 hover:border-navy">
      <span className="text-sm font-semibold text-muted">{label}</span>
      <span className={`mt-3 font-display text-3xl font-bold ${urgent ? 'text-alert' : 'text-navy'}`}>{value}</span>
      <span className="mt-2 flex items-center gap-1 text-xs font-semibold text-muted group-hover:text-navy">
        {hint ?? 'Open'} <ArrowRight className="size-3.5" aria-hidden />
      </span>
    </Link>
  )
}

export default async function Dashboard() {
  const [me, { data: d }] = await Promise.all([getMe(), api<One<Dash>>('/dashboard')])
  const hour = Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hour12: false, timeZone: 'Africa/Lagos' }).format(new Date()))
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  const tiles = [
    d.leads && <Tile key="l" label="New leads" value={d.leads.new} href="/leads?status=new" hint={`${d.leads.last30Days} in the last 30 days`} urgent={d.leads.new > 0} />,
    d.conversations && <Tile key="c" label="Open chats" value={d.conversations.open} href="/conversations" hint="Reply by email" urgent={d.conversations.open > 0} />,
    d.testimonials && <Tile key="t" label="Testimonials to review" value={d.testimonials.pending} href="/testimonials" urgent={d.testimonials.pending > 0} />,
    d.applications && <Tile key="a" label="Active applications" value={d.applications.active} href="/applications" hint={`${d.applications.last30Days} in the last 30 days`} />,
    d.billing && <Tile key="o" label="Open invoices" value={d.billing.openInvoices} href="/invoices?status=open" />,
    d.billing && <Tile key="od" label="Overdue invoices" value={d.billing.overdueInvoices} href="/invoices?status=overdue" urgent={d.billing.overdueInvoices > 0} />,
    d.billing && <Tile key="col" label="Collected, last 30 days" value={money(d.billing.collectedLast30Days)} href="/payments?status=success" />
  ].filter(Boolean)

  return (
    <>
      <PageHeader title={`${greeting}, ${me.name.split(' ')[0]}`} description="Here's what needs attention." />
      {tiles.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{tiles}</div> : <p className="card p-6 text-muted">Your role has no areas assigned yet.</p>}

      {d.leads?.recent.length ? (
        <Section title="Latest enquiries" className="mt-8" actions={<Link href="/leads" className="text-sm font-semibold text-navy">All leads</Link>}>
          <ul>
            {d.leads.recent.map(l => (
              <li key={l.id} className="border-b border-line last:border-0">
                <Link href={`/leads/${l.id}`} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 hover:bg-hover">
                  <span className="min-w-0">
                    <span className="block font-semibold">{l.organisation}</span>
                    <span className="block text-sm text-muted">
                      {l.name} · {l.interest}
                    </span>
                  </span>
                  <span className="flex items-center gap-3 text-sm text-muted">
                    <StatusBadge status={l.status} /> {ago(l.created_at)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {d.applications && Object.keys(d.applications.byStage).length ? (
        <Section title="Hiring pipeline" className="mt-8">
          <div className="grid grid-cols-2 gap-px bg-line sm:grid-cols-5">
            {['applied', 'screening', 'interview', 'offer', 'hired'].map(s => (
              <Link key={s} href={`/applications?stage=${s}`} className="bg-white px-5 py-4 hover:bg-hover">
                <span className="block text-xs font-bold uppercase tracking-wider text-muted">{s}</span>
                <span className="mt-1 block font-display text-2xl font-bold text-navy">{d.applications!.byStage[s] ?? 0}</span>
              </Link>
            ))}
          </div>
        </Section>
      ) : null}
    </>
  )
}
