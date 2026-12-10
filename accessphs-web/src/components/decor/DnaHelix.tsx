'use client'

import { useEffect, useRef } from 'react'

/*
 * A translucent 3D DNA helix made of glowing particles (after the design reference), in brand navy
 * and gold. Plain canvas, no libraries: about 2 KB of code.
 * - Turns slowly on its own and a little faster while the page scrolls.
 * - Fewer particles on phones; draws once and stays still under "reduce motion".
 * - Stops drawing while off screen or when the tab is hidden.
 */
type Props = { className?: string; turns?: number; density?: number; tone?: 'light' | 'dark' }

export function DnaHelix({ className = '', turns = 2.1, density = 1, tone = 'light' }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const small = window.innerWidth < 640
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    // Build the points once: two backbones, base-pair rungs, and a sparkle of loose dust.
    type P = { t: number; a: number; r: number; kind: 0 | 1 | 2; seed: number }
    const pts: P[] = []
    const steps = Math.round((small ? 70 : 120) * density)
    for (let i = 0; i < steps; i++) {
      const t = i / (steps - 1)
      const a = t * turns * Math.PI * 2
      // Each backbone is a loose ribbon of fine particles, not a single line: the "crystalline" look.
      for (let k = 0; k < (small ? 3 : 5); k++) {
        const j = () => (Math.random() - 0.5) * 0.16
        pts.push({ t: t + j() * 0.04, a: a + j(), r: 1 + j(), kind: 0, seed: Math.random() })
        pts.push({ t: t + j() * 0.04, a: a + Math.PI + j(), r: 1 + j(), kind: 0, seed: Math.random() })
      }
      if (i % 5 === 0) {
        const n = small ? 7 : 11
        for (let j = 1; j < n; j++) pts.push({ t, a, r: 1 - (2 * j) / n, kind: 1, seed: Math.random() })
      }
    }
    for (let i = 0; i < (small ? 60 : 140) * density; i++) {
      pts.push({ t: Math.random(), a: Math.random() * Math.PI * 2, r: 1.25 + Math.random() * 0.9, kind: 2, seed: Math.random() })
    }

    let w = 0
    let h = 0
    const resize = () => {
      const box = canvas.getBoundingClientRect()
      w = box.width
      h = box.height
      canvas.width = Math.max(1, Math.round(w * dpr))
      canvas.height = Math.max(1, Math.round(h * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    let spin = 0
    let scrollBoost = 0
    let lastY = window.scrollY
    let time = 0

    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      const radius = Math.min(w * 0.22, 122)
      const top = h * 0.04
      const span = h * 0.92
      // Tilt the whole helix a little, like the reference.
      const tilt = -0.42
      const cosT = Math.cos(tilt)
      const sinT = Math.sin(tilt)
      const cx = w / 2
      const cy = h / 2

      const out: { x: number; y: number; z: number; s: number; kind: number; seed: number }[] = []
      for (const p of pts) {
        const ang = p.a + spin
        const x0 = Math.cos(ang) * radius * p.r
        const z = Math.sin(ang) * radius * p.r
        const y0 = top + p.t * span - cy
        // Rotate in the screen plane for the tilt.
        const x = cx + x0 * cosT - y0 * sinT
        const y = cy + x0 * sinT + y0 * cosT + (p.kind === 2 ? Math.sin(time * 0.6 + p.seed * 9) * 6 : 0)
        const depth = Math.min(1, Math.max(0, (z / radius + 1) / 2)) // 0 back, 1 front
        out.push({ x, y, z, s: depth, kind: p.kind, seed: p.seed })
      }
      out.sort((a, b) => a.z - b.z)

      for (const o of out) {
        const twinkle = reduce ? 1 : 0.75 + 0.25 * Math.sin(time * 2 + o.seed * 20)
        let size: number
        let alpha: number
        let color: string
        const dark = tone === 'dark'
        if (o.kind === 0) {
          size = 0.7 + o.s * 2.1
          alpha = (0.12 + o.s * 0.68) * twinkle
          color = dark
            ? o.seed > 0.75 ? '246,214,40' : o.seed > 0.35 ? '255,255,255' : '150,178,255'
            : o.seed > 0.8 ? '214,182,0' : o.seed > 0.4 ? '13,30,102' : '64,92,196'
        } else if (o.kind === 1) {
          size = 0.5 + o.s * 1.1
          alpha = (0.06 + o.s * (dark ? 0.4 : 0.3)) * twinkle
          color = o.seed > 0.55 ? (dark ? '246,214,40' : '214,182,0') : dark ? '170,195,255' : '90,116,210'
        } else {
          size = 0.5 + o.s * 1.3
          alpha = (0.05 + o.s * (dark ? 0.4 : 0.28)) * twinkle
          color = o.seed > 0.6 ? (dark ? '246,214,40' : '214,182,0') : dark ? '200,215,255' : '110,130,205'
        }
        // Soft glow on the brightest front particles (on light backgrounds, gold only: navy glows look grey).
        if (o.kind === 0 && o.s > 0.78 && (dark ? o.seed > 0.35 : o.seed > 0.8)) {
          ctx.fillStyle = `rgba(${dark ? color : '234,205,18'},${alpha * (dark ? 0.28 : 0.22)})`
          ctx.beginPath()
          ctx.arc(o.x, o.y, size * (small ? 2.2 : 3.2), 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.fillStyle = `rgba(${color},${alpha})`
        ctx.beginPath()
        ctx.arc(o.x, o.y, size, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    if (reduce) {
      spin = 0.6
      draw()
      const ro = new ResizeObserver(() => {
        resize()
        draw()
      })
      ro.observe(canvas)
      return () => ro.disconnect()
    }

    let raf = 0
    let visible = true
    let last = performance.now()
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      time += dt
      const y = window.scrollY
      scrollBoost += (y - lastY) * 0.004
      lastY = y
      scrollBoost *= 0.9
      spin += dt * 0.35 + scrollBoost * 0.2
      draw()
      raf = visible && !document.hidden ? requestAnimationFrame(frame) : 0
    }
    const start = () => {
      if (!raf && visible && !document.hidden) {
        last = performance.now()
        raf = requestAnimationFrame(frame)
      }
    }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      start()
    })
    io.observe(canvas)
    const ro = new ResizeObserver(() => {
      resize()
      if (!raf) draw()
    })
    ro.observe(canvas)
    document.addEventListener('visibilitychange', start)
    start()
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      document.removeEventListener('visibilitychange', start)
    }
  }, [turns, density, tone])

  return <canvas ref={ref} aria-hidden className={`pointer-events-none block ${className}`} />
}
