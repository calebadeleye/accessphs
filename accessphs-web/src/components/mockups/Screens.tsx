import { AlertTriangle, Check, Mic, PhoneOff, Search, Video } from 'lucide-react'
import type { ReactNode } from 'react'

/**
 * Product screens drawn in code rather than screenshots: always sharp, legible at every size,
 * consistent in style, and readable by search engines (audit §5). Data shown is illustrative.
 */

export function ScreenFrame({ url, children, className = '' }: { url: string; children: ReactNode; className?: string }) {
  return (
    <figure className={`glass-strong min-w-0 max-w-full overflow-hidden rounded-[1.4rem] ${className}`}>
      <div className="flex items-center gap-2 border-b border-line/70 bg-white/70 px-4 py-2.5">
        <span className="flex gap-1.5" aria-hidden>
          <span className="size-2.5 rounded-full bg-[#e3e7ef]" />
          <span className="size-2.5 rounded-full bg-[#e3e7ef]" />
          <span className="size-2.5 rounded-full bg-[#e3e7ef]" />
        </span>
        <span className="mx-auto truncate rounded-full bg-canvas px-3 py-0.5 text-[0.68rem] font-medium text-muted">{url}</span>
      </div>
      <div className="bg-surface/90 p-4 text-[0.78rem] leading-snug text-ink sm:p-5">{children}</div>
    </figure>
  )
}

function Pill({ tone, children }: { tone: 'ok' | 'warn' | 'alert' | 'neutral' | 'accent'; children: ReactNode }) {
  const t = {
    ok: 'bg-ok-wash text-ok',
    warn: 'bg-warn-wash text-warn',
    alert: 'bg-alert-wash text-alert',
    neutral: 'bg-canvas-deep text-ink-soft',
    accent: 'bg-accent-wash text-accent-strong'
  }[tone]
  return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[0.68rem] font-semibold ${t}`}>{children}</span>
}

/** Floating glass metric chip, like the concept's "Wellness Score 98/100". */
export function FloatChip({
  label,
  value,
  hint,
  tone = 'accent',
  className = '',
  spark = false
}: {
  label: string
  value: string
  hint?: string
  tone?: 'accent' | 'alert' | 'ok'
  className?: string
  spark?: boolean
}) {
  const dot = tone === 'alert' ? 'bg-alert' : tone === 'ok' ? 'bg-ok' : 'bg-accent-bright'
  return (
    <div className={`glass-strong rounded-2xl px-4 py-3 ${className}`}>
      <p className="flex items-center gap-1.5 text-[0.7rem] font-semibold text-muted">
        <span className={`size-1.5 rounded-full ${dot}`} aria-hidden />
        {label}
      </p>
      <p className="mt-1 font-display text-2xl font-bold tracking-tight">{value}</p>
      {hint ? <p className="text-[0.7rem] text-muted">{hint}</p> : null}
      {spark ? (
        <svg viewBox="0 0 120 32" className="mt-2 h-7 w-28" aria-hidden>
          {[10, 16, 12, 20, 18, 26, 24, 30].map((h, i) => (
            <rect key={i} x={i * 15} y={32 - h} width="9" height={h} rx="2" className={i === 7 ? 'fill-accent-bright' : 'fill-accent-bright/35'} />
          ))}
        </svg>
      ) : null}
    </div>
  )
}

export function EmrChartScreen() {
  return (
    <ScreenFrame url="app.accessemr.com/patients/AE-20418/encounter">
      <div className="flex flex-wrap items-center gap-3">
        <span className="inline-flex size-10 items-center justify-center rounded-full bg-navy font-display text-sm font-bold text-white">AO</span>
        <div className="min-w-0">
          <p className="font-display text-[0.95rem] font-bold">Adaeze Okonkwo</p>
          <p className="text-muted">F · 34 yrs · AE-20418 · Outpatient</p>
        </div>
        <div className="ml-auto flex gap-1.5">
          <Pill tone="alert">Allergy: Penicillin</Pill>
          <Pill tone="accent">HMO: Gold plan</Pill>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2 min-[420px]:grid-cols-4">
        {[
          ['BP', '128/82', 'mmHg'],
          ['Pulse', '88', 'bpm'],
          ['Temp', '37.9', '°C'],
          ['SpO₂', '98', '%']
        ].map(([k, v, u]) => (
          <div key={k} className="rounded-xl bg-white px-2.5 py-2 shadow-[0_1px_0_rgb(0_0_0/0.04)]">
            <p className="text-[0.66rem] text-muted">{k}</p>
            <p className="font-display text-[0.95rem] font-bold">
              {v} <span className="text-[0.62rem] font-medium text-muted">{u}</span>
            </p>
          </div>
        ))}
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-[1.2fr_1fr]">
        <div className="rounded-xl bg-white p-3">
          <p className="text-[0.68rem] font-bold uppercase tracking-wider text-muted">Assessment</p>
          <p className="mt-1.5">Uncomplicated malaria (B54). Started on artemether-lumefantrine.</p>
          <p className="mt-2 flex items-center gap-1.5 text-[0.7rem] text-muted">
            <Check className="size-3.5 text-ok" aria-hidden /> Signed by Dr. Bello · 10:42
          </p>
        </div>
        <div className="rounded-xl bg-white p-3">
          <p className="text-[0.68rem] font-bold uppercase tracking-wider text-muted">Orders</p>
          <ul className="mt-1.5 space-y-1.5">
            <li className="flex items-center justify-between gap-2">
              Malaria RDT <Pill tone="ok">Resulted</Pill>
            </li>
            <li className="flex items-center justify-between gap-2">
              Full blood count <Pill tone="warn">Sample taken</Pill>
            </li>
            <li className="flex items-center justify-between gap-2">
              Coartem 80/480 <Pill tone="neutral">At pharmacy</Pill>
            </li>
          </ul>
        </div>
      </div>
    </ScreenFrame>
  )
}

export function PharmacyScreen() {
  const rows: [string, string, string, 'ok' | 'warn' | 'alert'][] = [
    ['Amoxicillin 500 mg caps', 'B-2291', '1,240', 'ok'],
    ['Artemether-lumefantrine', 'B-1170', '86', 'warn'],
    ['Paracetamol 500 mg tabs', 'B-3305', '4,900', 'ok'],
    ['Ceftriaxone 1 g inj', 'B-0942', '12', 'alert']
  ]
  return (
    <ScreenFrame url="app.accessemr.com/pharmacy/inventory">
      <div className="grid grid-cols-3 gap-2">
        {[
          ['Items in stock', '343', ''],
          ['Expiring soon', '6', 'text-warn'],
          ['Low stock', '2', 'text-alert']
        ].map(([k, v, c]) => (
          <div key={k} className="rounded-xl bg-white px-3 py-2.5">
            <p className="text-[0.66rem] text-muted">{k}</p>
            <p className={`font-display text-xl font-bold ${c}`}>{v}</p>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-muted">
        <Search className="size-3.5" aria-hidden /> Search drugs, batches or brands
      </div>
      <table className="mt-3 w-full text-left">
        <thead>
          <tr className="text-[0.66rem] uppercase tracking-wider text-muted">
            <th className="pb-1.5 font-semibold">Product</th>
            <th className="hidden pb-1.5 font-semibold sm:table-cell">Batch</th>
            <th className="pb-1.5 text-right font-semibold">Qty</th>
            <th className="pb-1.5 text-right font-semibold">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line/70">
          {rows.map(([name, batch, qty, s]) => (
            <tr key={name}>
              <td className="py-2 pr-2 font-medium">{name}</td>
              <td className="hidden py-2 text-muted sm:table-cell">{batch}</td>
              <td className="py-2 text-right">{qty}</td>
              <td className="py-2 text-right">
                <Pill tone={s}>{s === 'ok' ? 'In stock' : s === 'warn' ? 'Expiring' : 'Low'}</Pill>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </ScreenFrame>
  )
}

export function SafetyAlertCard({ className = '' }: { className?: string }) {
  return (
    <div className={`glass-strong max-w-[17rem] rounded-2xl p-4 ${className}`}>
      <p className="flex items-center gap-2 text-[0.72rem] font-bold text-alert">
        <AlertTriangle className="size-4" aria-hidden /> Interaction check
      </p>
      <p className="mt-1.5 text-[0.8rem] font-semibold leading-snug">Rifampicin may lower artemether-lumefantrine levels.</p>
      <p className="mt-1 text-[0.7rem] text-muted">Review before dispensing</p>
    </div>
  )
}

export function BillingScreen() {
  const items: [string, string][] = [
    ['Consultation (GP)', '12,000'],
    ['Full blood count', '8,500'],
    ['Malaria RDT', '4,000'],
    ['Coartem 80/480 × 6', '9,600']
  ]
  return (
    <ScreenFrame url="app.accessemr.com/billing/invoices/INV-48213">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[0.68rem] font-bold uppercase tracking-wider text-muted">Invoice INV-48213</p>
          <p className="mt-0.5 font-display text-[0.95rem] font-bold">Adaeze Okonkwo</p>
          <p className="text-muted">HMO Gold plan · tariff applied</p>
        </div>
        <Pill tone="warn">Part-paid</Pill>
      </div>
      <ul className="mt-3 divide-y divide-line/70 rounded-xl bg-white px-3">
        {items.map(([k, v]) => (
          <li key={k} className="flex justify-between py-2">
            <span>{k}</span>
            <span className="tabular-nums">₦{v}</span>
          </li>
        ))}
      </ul>
      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
        {[
          ['Total', '₦34,100'],
          ['HMO covers', '₦25,575'],
          ['Patient owes', '₦8,525']
        ].map(([k, v]) => (
          <div key={k} className="rounded-xl bg-white px-2 py-2">
            <p className="text-[0.64rem] text-muted">{k}</p>
            <p className="font-display text-[0.9rem] font-bold">{v}</p>
          </div>
        ))}
      </div>
    </ScreenFrame>
  )
}

export function LabScreen() {
  const rows: [string, string, string, 'ok' | 'warn' | 'neutral' | 'alert'][] = [
    ['LB-7781', 'Full blood count', 'Collected 09:12', 'warn'],
    ['LB-7782', 'Lipid profile', 'Awaiting sample', 'neutral'],
    ['LB-7779', 'Malaria RDT', 'Verified 09:40', 'ok'],
    ['LB-7776', 'Potassium', 'Critical value', 'alert']
  ]
  return (
    <ScreenFrame url="app.accessemr.com/lab/worklist">
      <p className="text-[0.68rem] font-bold uppercase tracking-wider text-muted">Today’s worklist</p>
      <ul className="mt-2 space-y-1.5">
        {rows.map(([id, test, st, tone]) => (
          <li key={id} className="flex items-center gap-3 rounded-xl bg-white px-3 py-2">
            <span className="font-mono text-[0.7rem] text-muted">{id}</span>
            <span className="min-w-0 flex-1 truncate font-medium">{test}</span>
            <Pill tone={tone}>{st}</Pill>
          </li>
        ))}
      </ul>
      <div className="mt-3 rounded-xl bg-white p-3">
        <div className="flex justify-between">
          <span className="font-medium">Haemoglobin</span>
          <span className="font-display font-bold">
            10.2 <span className="text-[0.66rem] font-medium text-muted">g/dL</span>
          </span>
        </div>
        <div className="relative mt-2 h-1.5 rounded-full bg-canvas-deep" aria-hidden>
          <div className="absolute inset-y-0 left-[35%] right-[25%] rounded-full bg-ok/30" />
          <div className="absolute -top-1 left-[28%] size-3.5 rounded-full border-2 border-white bg-warn" />
        </div>
        <p className="mt-1.5 text-[0.68rem] text-muted">Reference range 12.0 to 15.5 · flagged low</p>
      </div>
    </ScreenFrame>
  )
}

export function TelemedicineScreen() {
  return (
    <ScreenFrame url="app.accessemr.com/telemedicine/visit/TV-1182">
      <div className="grid gap-3 sm:grid-cols-[1.3fr_1fr]">
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-gradient-to-br from-navy to-navy-deep">
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="inline-flex size-16 items-center justify-center rounded-full bg-white/10 font-display text-xl font-bold text-white">
              KO
            </span>
          </div>
          <span className="absolute left-2.5 top-2.5 rounded-full bg-black/35 px-2 py-0.5 text-[0.66rem] font-medium text-white">
            Kemi Olatunji · 12:04
          </span>
          <div className="absolute bottom-2.5 right-2.5 flex size-14 items-center justify-center rounded-lg border border-white/30 bg-white/15 text-[0.66rem] text-white">
            You
          </div>
          <div className="absolute bottom-2.5 left-2.5 flex gap-1.5">
            {[Mic, Video].map((I, i) => (
              <span key={i} className="inline-flex size-7 items-center justify-center rounded-full bg-white/20 text-white">
                <I className="size-3.5" aria-hidden />
              </span>
            ))}
            <span className="inline-flex size-7 items-center justify-center rounded-full bg-alert text-white">
              <PhoneOff className="size-3.5" aria-hidden />
            </span>
          </div>
        </div>
        <div className="space-y-2">
          <div className="rounded-xl bg-white p-3">
            <p className="text-[0.68rem] font-bold uppercase tracking-wider text-muted">Visit note</p>
            <p className="mt-1">BP review. Home readings stable. Continue amlodipine 5 mg.</p>
          </div>
          <div className="rounded-xl bg-white p-3">
            <p className="text-[0.68rem] font-bold uppercase tracking-wider text-muted">Prescription</p>
            <p className="mt-1 flex items-center justify-between gap-2">
              Amlodipine 5 mg <Pill tone="ok">Sent</Pill>
            </p>
          </div>
        </div>
      </div>
    </ScreenFrame>
  )
}

export const screenFor: Record<string, () => React.JSX.Element> = {
  'accessemr-platform': EmrChartScreen,
  'access-pharmacy': PharmacyScreen,
  'access-billing': BillingScreen,
  'access-telemedicine': TelemedicineScreen,
  'access-lab': LabScreen
}
