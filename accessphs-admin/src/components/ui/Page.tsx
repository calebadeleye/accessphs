import Link from 'next/link'
import type { ReactNode } from 'react'
import { ChevronLeft, Lock, Inbox } from 'lucide-react'

export function PageHeader({ title, description, actions, back }: { title: string; description?: ReactNode; actions?: ReactNode; back?: { href: string; label: string } }) {
  return (
    <header className="mb-6">
      {back ? (
        <Link href={back.href} className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-muted hover:text-navy">
          <ChevronLeft className="size-4" aria-hidden />
          {back.label}
        </Link>
      ) : null}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
          {description ? <p className="mt-1.5 text-muted">{description}</p> : null}
        </div>
        {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
      </div>
    </header>
  )
}

const tones = {
  neutral: 'bg-hover text-ink-soft',
  info: 'bg-info-wash text-navy',
  ok: 'bg-ok-wash text-ok',
  warn: 'bg-warn-wash text-warn',
  alert: 'bg-alert-wash text-alert',
  gold: 'bg-gold-wash text-gold-ink'
} as const
export type Tone = keyof typeof tones

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: Tone }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${tones[tone]}`}>{children}</span>
}

/** Consistent colours for every status value used in the API. */
const statusTone: Record<string, Tone> = {
  new: 'gold', contacted: 'info', qualified: 'info', adopted: 'ok', closed: 'neutral',
  open: 'info', pending: 'warn', approved: 'ok', rejected: 'alert',
  draft: 'neutral', paid: 'ok', void: 'neutral', expired: 'alert', overdue: 'alert',
  success: 'ok', failed: 'alert', abandoned: 'neutral',
  active: 'ok', invited: 'warn', suspended: 'alert',
  published: 'ok', live: 'ok', beta: 'gold', coming_soon: 'neutral',
  applied: 'gold', screening: 'info', interview: 'info', offer: 'info', hired: 'ok',
  scheduled: 'info', sending: 'gold', sent: 'ok', cancelled: 'neutral', skipped: 'neutral',
  subscribed: 'ok', unsubscribed: 'neutral', bounced: 'alert'
}
export function StatusBadge({ status, label }: { status: string; label?: string }) {
  return <Badge tone={statusTone[status.toLowerCase()] ?? 'neutral'}>{label ?? status.toLowerCase().replace(/_/g, ' ')}</Badge>
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <Inbox className="size-8 text-muted" aria-hidden />
      <p className="mt-3 font-semibold">{title}</p>
      {children ? <div className="mt-1 max-w-sm text-sm text-muted">{children}</div> : null}
    </div>
  )
}

export function NoAccess() {
  return (
    <div className="card flex flex-col items-center px-6 py-16 text-center">
      <Lock className="size-8 text-muted" aria-hidden />
      <h1 className="mt-3 text-xl font-bold">You don&apos;t have access to this area</h1>
      <p className="mt-1 text-muted">Ask an administrator to change your role if you need it.</p>
    </div>
  )
}

export function Section({ title, actions, children, className = '' }: { title?: string; actions?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`card min-w-0 ${className}`}>
      {title || actions ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          {title ? <h2 className="text-base font-bold">{title}</h2> : <span />}
          {actions}
        </div>
      ) : null}
      {children}
    </section>
  )
}

/** A label/value list for detail screens. */
export function Details({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className="grid gap-x-6 gap-y-3 p-5 sm:grid-cols-[10rem_1fr]">
      {items.map(([k, v]) => (
        <div key={k} className="contents">
          <dt className="text-sm font-semibold text-muted">{k}</dt>
          <dd className="min-w-0 break-words text-sm">{v ?? '—'}</dd>
        </div>
      ))}
    </dl>
  )
}
