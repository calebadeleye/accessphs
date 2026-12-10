import Link from 'next/link'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'light' | 'ghost' | 'gold' | 'outlineLight'

const base =
  'group inline-flex min-h-12 items-center justify-center gap-3 rounded-full text-[0.95rem] font-semibold transition-[background-color,box-shadow,transform,color] duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60'

const variants: Record<Variant, string> = {
  primary: 'bg-navy text-white pl-6 pr-1.5 hover:bg-navy-deep shadow-[0_12px_24px_-12px_rgb(13_30_102/0.55)]',
  secondary: 'border border-ink/20 bg-white/40 px-6 text-ink hover:border-ink/40 hover:bg-white/80',
  light: 'bg-white text-ink pl-6 pr-1.5 hover:bg-accent-wash',
  ghost: 'px-2 text-ink underline-offset-4 hover:underline',
  // For dark backgrounds
  gold: 'bg-brand-gold text-navy-deep pl-6 pr-1.5 hover:bg-[#f3da3a] shadow-[0_14px_30px_-14px_rgb(234_205_18/0.7)]',
  outlineLight: 'border border-white/35 px-6 text-white hover:border-white/70 hover:bg-white/10'
}

function Trailing({ variant, external }: { variant: Variant; external?: boolean }) {
  const Arrow = external ? ArrowUpRight : ArrowRight
  if (variant === 'primary' || variant === 'light' || variant === 'gold') {
    return (
      <span
        className={`inline-flex size-9 items-center justify-center rounded-full transition-transform duration-200 group-hover:translate-x-0.5 ${
          variant === 'primary' ? 'bg-white/15' : variant === 'gold' ? 'bg-navy text-brand-gold' : 'bg-navy text-white'
        }`}
      >
        <Arrow className="size-4" aria-hidden />
      </span>
    )
  }
  return <Arrow className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
}

export function ButtonLink({
  href,
  children,
  variant = 'primary',
  className = '',
  ...rest
}: { href: string; children: ReactNode; variant?: Variant; className?: string } & Omit<ComponentProps<typeof Link>, 'href'>) {
  const external = href.startsWith('http')
  return (
    <Link
      href={href}
      className={`${base} ${variants[variant]} ${className}`}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      {...rest}
    >
      <span>{children}</span>
      <Trailing variant={variant} external={external} />
    </Link>
  )
}

export function Button({
  children,
  variant = 'primary',
  className = '',
  arrow = true,
  ...rest
}: { variant?: Variant; arrow?: boolean } & ComponentProps<'button'>) {
  return (
    <button className={`${base} ${variants[variant]} ${!arrow && variant === 'primary' ? 'pr-6' : ''} ${className}`} {...rest}>
      <span>{children}</span>
      {arrow && <Trailing variant={variant} />}
    </button>
  )
}
