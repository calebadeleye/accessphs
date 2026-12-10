import type { CSSProperties, ReactNode } from 'react'
import { RevealLayer } from './RevealLayer'

/*
 * Decorative motifs: blurred tropical leaves (after the design concept) plus medical shapes.
 * Each one drifts into place when its section scrolls into view (see RevealLayer + globals.css),
 * then keeps a slow idle motion. Purely decorative: aria-hidden, no pointer events, and all motion
 * is removed under prefers-reduced-motion. Brand palette only: deep blue and gold, no green.
 */

export type MotifKind = 'monstera' | 'palm' | 'cross' | 'capsule' | 'dna' | 'ecg' | 'molecule' | 'stethoscope'
export type Tone = 'light' | 'dark'
type Idle = 'sway' | 'float' | 'drift' | 'none'
type From = 'left' | 'right' | 'up' | 'down'

const palette: Record<Tone, { a: string; b: string; line: string; vein: string; glass: string; glassEdge: string }> = {
  light: {
    a: '#1f3a8a',
    b: '#071236',
    line: '#0d1e66',
    vein: 'rgb(255 255 255 / 0.18)',
    glass: 'rgb(255 255 255 / 0.75)',
    glassEdge: 'rgb(13 30 102 / 0.16)'
  },
  dark: {
    a: '#3552b8',
    b: '#1a2f86',
    line: '#8ea2ef',
    vein: 'rgb(255 255 255 / 0.14)',
    glass: 'rgb(255 255 255 / 0.1)',
    glassEdge: 'rgb(255 255 255 / 0.28)'
  }
}
const GOLD = '#eacd12'

const r = (n: number) => Math.round(n * 10) / 10

/* ---------- Geometry, computed once at module load ---------- */

const monstera = (() => {
  const slits: string[] = []
  for (let i = 0; i < 5; i++) {
    const y = 30 + (0.2 + i * 0.15) * 160
    const inner = 22 + i * 2
    for (const side of [-1, 1]) {
      slits.push(`M${r(100 + side * inner)} ${r(y)} L${r(100 + side * 110)} ${r(y + (i - 2) * 6 + 14)}`)
    }
  }
  const holes = [0.32, 0.55, 0.76].flatMap((t) =>
    [-1, 1].map((side) => ({ cx: r(100 + side * 48), cy: r(30 + t * 160 + 6), rx: 7, ry: 4.5 }))
  )
  return { slits, holes }
})()

const palm = (() => {
  const leaflets: string[] = []
  const count = 18
  for (let i = 0; i < count; i++) {
    const t = (i + 1) / (count + 1)
    const x = (1 - t) ** 2 * 20 + 2 * (1 - t) * t * 120 + t ** 2 * 300
    const y = (1 - t) ** 2 * 230 + 2 * (1 - t) * t * 40 + t ** 2 * 30
    const angle = Math.atan2(2 * (1 - t) * -190 + 2 * t * -10, 2 * (1 - t) * 100 + 2 * t * 180)
    const len = 95 * Math.sin(Math.PI * (0.15 + t * 0.85)) + 25
    for (const side of [-1, 1]) {
      const a = angle + side * (Math.PI / 2.6)
      const tipX = x + Math.cos(a) * len
      const tipY = y + Math.sin(a) * len + len * 0.25
      const midX = x + Math.cos(a) * len * 0.5
      const midY = y + Math.sin(a) * len * 0.5
      const nx = Math.cos(a + Math.PI / 2) * 7
      const ny = Math.sin(a + Math.PI / 2) * 7
      leaflets.push(
        `M${r(x)} ${r(y)} Q${r(midX + nx)} ${r(midY + ny)} ${r(tipX)} ${r(tipY)} Q${r(midX - nx)} ${r(midY - ny)} ${r(x)} ${r(y)}Z`
      )
    }
  }
  return leaflets
})()

const dna = (() => {
  const strand = (phase: number) => {
    const pts: string[] = []
    for (let i = 0; i <= 60; i++) {
      const y = i * 5
      pts.push(`${i ? 'L' : 'M'}${r(50 + Math.sin(i / 6 + phase) * 32)} ${y}`)
    }
    return pts.join(' ')
  }
  const rungs: { x1: number; x2: number; y: number; front: boolean }[] = []
  for (let i = 2; i < 60; i += 4) {
    const s = Math.sin(i / 6)
    rungs.push({ x1: r(50 + s * 32), x2: r(50 - s * 32), y: i * 5, front: Math.cos(i / 6) > 0 })
  }
  return { a: strand(0), b: strand(Math.PI), rungs }
})()

const molecule = (() => {
  const nodes = Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2
    return { x: r(100 + Math.cos(a) * 46), y: r(100 + Math.sin(a) * 46) }
  })
  const outer = [
    { from: 0, x: 100, y: 18 },
    { from: 2, x: 178, y: 146 },
    { from: 4, x: 22, y: 146 }
  ]
  return { nodes, outer }
})()

/* ---------- Shapes ---------- */

function Shape({ kind, tone, id }: { kind: MotifKind; tone: Tone; id: string }) {
  const c = palette[tone]
  switch (kind) {
    case 'monstera':
      return (
        <svg viewBox="0 0 200 230" className="h-full w-full overflow-visible">
          <defs>
            <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={c.a} />
              <stop offset="1" stopColor={c.b} />
            </linearGradient>
            <mask id={`${id}m`}>
              <rect x="-20" y="-20" width="240" height="270" fill="white" />
              {monstera.slits.map((d) => (
                <path key={d} d={d} stroke="black" strokeWidth="7" strokeLinecap="round" />
              ))}
              {monstera.holes.map((h) => (
                <ellipse key={`${h.cx}-${h.cy}`} {...h} fill="black" />
              ))}
            </mask>
          </defs>
          <g mask={`url(#${id}m)`}>
            <path d="M100 22 C 62 4 10 30 8 98 C 6 160 50 210 100 222 C 150 210 194 160 192 98 C 190 30 138 4 100 22 Z" fill={`url(#${id}g)`} />
            <path d="M100 22 L100 222" stroke={c.vein} strokeWidth="3" />
          </g>
          <path d="M100 210 Q 104 236 96 262" stroke={c.b} strokeWidth="6" fill="none" strokeLinecap="round" />
        </svg>
      )
    case 'palm':
      return (
        <svg viewBox="0 0 320 300" className="h-full w-full overflow-visible">
          <defs>
            <linearGradient id={`${id}g`} x1="0" y1="1" x2="1" y2="0">
              <stop offset="0" stopColor={c.b} />
              <stop offset="1" stopColor={c.a} />
            </linearGradient>
          </defs>
          <g fill={`url(#${id}g)`}>
            {palm.map((d) => (
              <path key={d} d={d} />
            ))}
          </g>
          <path d="M20 230 Q 120 40 300 30" stroke={c.b} strokeWidth="5" fill="none" strokeLinecap="round" />
        </svg>
      )
    case 'cross':
      // A frosted-glass medical cross with a gold edge highlight.
      return (
        <svg viewBox="0 0 120 120" className="h-full w-full overflow-visible">
          <defs>
            <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={c.glass} />
              <stop offset="1" stopColor={tone === 'light' ? 'rgb(214 222 244 / 0.7)' : 'rgb(255 255 255 / 0.04)'} />
            </linearGradient>
          </defs>
          <path
            d="M44 8 h32 a6 6 0 0 1 6 6 v30 h30 a6 6 0 0 1 6 6 v20 a6 6 0 0 1 -6 6 h-30 v30 a6 6 0 0 1 -6 6 h-32 a6 6 0 0 1 -6 -6 v-30 h-30 a6 6 0 0 1 -6 -6 v-20 a6 6 0 0 1 6 -6 h30 v-30 a6 6 0 0 1 6 -6 z"
            fill={`url(#${id}g)`}
            stroke={c.glassEdge}
            strokeWidth="1.5"
          />
          <path d="M44 9.5 h32" stroke={GOLD} strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      )
    case 'capsule':
      return (
        <svg viewBox="0 0 140 60" className="h-full w-full overflow-visible">
          <defs>
            <clipPath id={`${id}c`}>
              <rect x="4" y="6" width="132" height="48" rx="24" />
            </clipPath>
          </defs>
          <g clipPath={`url(#${id}c)`}>
            <rect x="4" y="6" width="66" height="48" fill={tone === 'light' ? '#0d1e66' : '#3552b8'} />
            <rect x="70" y="6" width="66" height="48" fill={GOLD} />
            <rect x="14" y="13" width="112" height="9" rx="4.5" fill="rgb(255 255 255 / 0.35)" />
          </g>
          <rect x="4" y="6" width="132" height="48" rx="24" fill="none" stroke="rgb(255 255 255 / 0.5)" strokeWidth="1.5" />
        </svg>
      )
    case 'dna':
      return (
        <svg viewBox="0 0 100 300" className="motif-draw h-full w-full overflow-visible" fill="none" strokeLinecap="round">
          {dna.rungs.map((g) => (
            <line key={g.y} x1={g.x1} x2={g.x2} y1={g.y} y2={g.y} stroke={g.front ? GOLD : c.line} strokeOpacity={g.front ? 0.9 : 0.35} strokeWidth="3" />
          ))}
          <path d={dna.a} stroke={c.line} strokeWidth="4" pathLength={1} />
          <path d={dna.b} stroke={c.line} strokeOpacity="0.55" strokeWidth="4" pathLength={1} />
        </svg>
      )
    case 'ecg':
      // A heartbeat trace that draws itself in when revealed.
      return (
        <svg viewBox="0 0 400 100" className="motif-draw h-full w-full overflow-visible" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M0 60 H120 L135 60 L145 40 L155 60 L170 60 L182 8 L196 92 L208 60 L230 60 L242 48 L254 60 H400" stroke={c.line} strokeOpacity="0.25" strokeWidth="10" pathLength={1} />
          <path d="M0 60 H120 L135 60 L145 40 L155 60 L170 60 L182 8 L196 92 L208 60 L230 60 L242 48 L254 60 H400" stroke={GOLD} strokeWidth="3.5" pathLength={1} />
          <circle cx="400" cy="60" r="5" fill={GOLD} className="motif-dot" />
        </svg>
      )
    case 'molecule':
      return (
        <svg viewBox="0 0 200 200" className="h-full w-full overflow-visible" fill="none">
          <polygon points={molecule.nodes.map((n) => `${n.x},${n.y}`).join(' ')} stroke={c.line} strokeOpacity="0.6" strokeWidth="3" />
          {molecule.outer.map((o) => (
            <line key={o.from} x1={molecule.nodes[o.from].x} y1={molecule.nodes[o.from].y} x2={o.x} y2={o.y} stroke={c.line} strokeOpacity="0.45" strokeWidth="3" />
          ))}
          {molecule.nodes.map((n, i) => (
            <circle key={i} cx={n.x} cy={n.y} r={i % 2 ? 8 : 10} fill={i % 2 ? GOLD : c.line} />
          ))}
          {molecule.outer.map((o) => (
            <circle key={`o${o.from}`} cx={o.x} cy={o.y} r="7" fill={c.glass} stroke={c.line} strokeOpacity="0.5" strokeWidth="2" />
          ))}
        </svg>
      )
    case 'stethoscope':
      return (
        <svg viewBox="0 0 160 200" className="motif-draw h-full w-full overflow-visible" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M40 10 V60 C40 95 120 95 120 60 V10" stroke={c.line} strokeWidth="7" pathLength={1} />
          <path d="M80 86 V130 C80 165 120 172 128 150" stroke={c.line} strokeWidth="7" pathLength={1} />
          <circle cx="40" cy="10" r="6" fill={GOLD} />
          <circle cx="120" cy="10" r="6" fill={GOLD} />
          <circle cx="132" cy="138" r="18" fill={c.glass} stroke={c.line} strokeWidth="6" />
          <circle cx="132" cy="138" r="6" fill={GOLD} />
        </svg>
      )
  }
}

export type MotifProps = {
  kind: MotifKind
  tone?: Tone
  /** Gaussian blur in px; larger reads as further out of focus. */
  blur?: number
  rotate?: number
  opacity?: number
  /** Seconds: offsets both the reveal and the idle motion so neighbours don't move in lockstep. */
  delay?: number
  /** Direction it drifts in from when revealed. */
  from?: From
  idle?: Idle
  /** Position and size utilities, e.g. "-left-20 top-10 h-64 w-56". */
  className?: string
}

const fromOffset: Record<From, [string, string]> = {
  left: ['-60px', '0px'],
  right: ['60px', '0px'],
  up: ['0px', '-50px'],
  down: ['0px', '60px']
}

const defaultIdle: Record<MotifKind, Idle> = {
  monstera: 'sway',
  palm: 'sway',
  cross: 'float',
  capsule: 'drift',
  dna: 'float',
  ecg: 'none',
  molecule: 'drift',
  stethoscope: 'sway'
}

export function Motif({ kind, tone = 'light', blur = 0, rotate = 0, opacity = 0.9, delay = 0, from = 'down', idle, className = '' }: MotifProps) {
  const [fx, fy] = fromOffset[from]
  const id = `m-${kind}-${tone}-${rotate}-${blur}-${delay}`.replace(/[^a-z0-9-]/gi, '')
  const style = {
    '--motif-o': opacity,
    '--motif-r': `${rotate}deg`,
    '--motif-fx': fx,
    '--motif-fy': fy,
    '--motif-d': `${delay * 0.25}s`,
    filter: blur ? `blur(${blur}px)` : undefined
  } as CSSProperties
  const anim = idle ?? defaultIdle[kind]
  return (
    <div aria-hidden data-leaf={kind === 'monstera' || kind === 'palm' ? '' : undefined} className={`motif pointer-events-none absolute select-none ${className}`} style={style}>
      <div className={`h-full w-full ${anim === 'none' ? '' : `motif-idle-${anim}`}`} style={{ animationDelay: `${-delay * 1.7}s` }}>
        <Shape kind={kind} tone={tone} id={id} />
      </div>
    </div>
  )
}

/** Back-compat alias used by the hero. */
export function Leaf(props: Omit<MotifProps, 'kind'> & { kind?: 'monstera' | 'palm' }) {
  return <Motif {...props} kind={props.kind ?? 'monstera'} />
}

/**
 * A layer of motifs behind a section's content. The parent must be `relative isolate` so the
 * layer sits behind the content but above any section background. It is revealed once, when
 * the section scrolls into view.
 *
 * `bleed` (default): the parent is a `container-page`. Motifs are positioned against the content
 * box but may spill into the page gutters; a full-viewport-width frame clips them at the screen
 * edge so they never cause sideways scrolling. Use bleed={false} inside a panel that clips itself.
 */
export function DecorLayer({ children, bleed = true }: { children: ReactNode; bleed?: boolean }) {
  if (!bleed) {
    return (
      <RevealLayer className="pointer-events-none absolute inset-0 -z-10">{children}</RevealLayer>
    )
  }
  // Outer: full viewport width, extended 8rem above and below, clips anything past the screen edge.
  // Inner: the section's own box (80rem max, centred), so motif positions match the section.
  return (
    <RevealLayer className="pointer-events-none absolute -inset-y-32 left-1/2 -z-10 w-screen -translate-x-1/2 overflow-hidden">
      <div className="relative mx-auto h-full w-full max-w-[80rem]">
        <div className="absolute inset-x-0 inset-y-32">{children}</div>
      </div>
    </RevealLayer>
  )
}
