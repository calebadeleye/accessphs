import Image from 'next/image'
import { withBase } from '@/lib/paths'

export default function AuthLayout({ children }: LayoutProps<'/'>) {
  return (
    <main className="grid min-h-dvh lg:grid-cols-[1fr_1.1fr]">
      <section className="relative hidden overflow-hidden bg-navy p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-32 -top-32 size-[30rem] rounded-full border border-white/10" aria-hidden />
        <div className="absolute -bottom-40 -left-20 size-[26rem] rounded-full bg-gold/15 blur-3xl" aria-hidden />
        <div className="relative flex items-center gap-3">
          <Image src={withBase('/brand/logo-mark.png')} alt="" width={40} height={40} />
          <span className="font-display text-lg font-bold">Access PHS</span>
        </div>
        <div className="relative">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold">Back office</p>
          <h1 className="mt-4 max-w-md text-4xl font-bold leading-tight">Leads, content, hiring and billing in one place.</h1>
        </div>
        <p className="relative text-sm text-white/60">Staff only. Every action is recorded in the audit log.</p>
      </section>
      <section className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <Image src={withBase('/brand/logo-mark.png')} alt="" width={36} height={36} />
            <span className="font-display text-lg font-bold">Access PHS back office</span>
          </div>
          {children}
        </div>
      </section>
    </main>
  )
}
