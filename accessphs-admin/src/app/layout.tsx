import type { Metadata } from 'next'
import { Hanken_Grotesk, Schibsted_Grotesk } from 'next/font/google'
import './globals.css'

const display = Schibsted_Grotesk({ subsets: ['latin'], weight: ['600', '700', '800'], variable: '--font-schibsted' })
const body = Hanken_Grotesk({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-hanken' })

export const metadata: Metadata = {
  title: { default: 'Back office | Access PHS', template: '%s | Access PHS back office' },
  robots: { index: false, follow: false }
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en-NG" className={`${display.variable} ${body.variable}`}>
      <body className="min-h-dvh antialiased">{children}</body>
    </html>
  )
}
