import type { ReactNode } from 'react'

/** Concept-style heading: plain words then an accent-coloured word, e.g. "Find the perfect *Plan*". */
export function AccentHeading({
  as: Tag = 'h2',
  plain,
  accent,
  className = ''
}: {
  as?: 'h1' | 'h2' | 'h3'
  plain: ReactNode
  accent?: ReactNode
  className?: string
}) {
  return (
    <Tag className={`font-normal ${className}`}>
      {plain}
      {accent ? (
        <>
          {' '}
          <span className="accent-word">{accent}</span>
        </>
      ) : null}
    </Tag>
  )
}

export function SectionIntro({
  eyebrow,
  plain,
  accent,
  lead,
  align = 'left',
  children
}: {
  eyebrow: string
  plain: ReactNode
  accent?: ReactNode
  lead?: ReactNode
  align?: 'left' | 'center'
  children?: ReactNode
}) {
  return (
    <div className={align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-xl'}>
      <p className="eyebrow">{eyebrow}</p>
      <AccentHeading plain={plain} accent={accent} className="mt-4 text-[2.15rem] sm:text-5xl" />
      {lead ? <p className="mt-5 text-[1.05rem] leading-relaxed text-muted sm:text-lg">{lead}</p> : null}
      {children}
    </div>
  )
}

export function StatusTag({ status }: { status: string }) {
  const s = status.toLowerCase()
  const style =
    s === 'live'
      ? 'bg-ok-wash text-ok'
      : s === 'beta'
        ? 'bg-warn-wash text-warn'
        : 'bg-canvas-deep text-muted'
  const label = s === 'live' ? 'Live' : s === 'beta' ? 'Beta' : 'In development'
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.7rem] font-bold uppercase tracking-wider ${style}`}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {label}
    </span>
  )
}
