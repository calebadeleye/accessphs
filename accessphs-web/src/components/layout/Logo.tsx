import Image from 'next/image'
import Link from 'next/link'

export function Logo({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="Access PHS home">
      <Image src="/brand/logo-mark.png" alt="" width={36} height={32} priority className="h-8 w-auto" />
      <span className="flex flex-col leading-none">
        <span className={`font-display text-[1.15rem] font-bold tracking-tight ${tone === 'light' ? 'text-white' : 'text-ink'}`}>
          Access PHS
        </span>
        <span className={`mt-0.5 hidden text-[0.62rem] font-medium tracking-wide sm:block ${tone === 'light' ? 'text-white/60' : 'text-muted'}`}>
          Access Providence Healthcare Systems
        </span>
      </span>
    </Link>
  )
}
