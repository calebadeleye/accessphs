import type { Metadata, Viewport } from 'next'
import { Hanken_Grotesk, Schibsted_Grotesk } from 'next/font/google'
import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { MobileTabBar } from '@/components/layout/MobileTabBar'
import { SupportChat } from '@/components/forms/SupportChat'
import { JsonLd, organizationLd, websiteLd } from '@/components/JsonLd'
import { site } from '@/lib/site'
import './globals.css'

// Self-hosted at build time by next/font: no third-party font request at runtime.
const display = Schibsted_Grotesk({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-schibsted' })
const body = Hanken_Grotesk({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-hanken' })

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | ${site.tagline}`,
    template: `%s | ${site.name}`
  },
  description: site.description,
  applicationName: site.name,
  appleWebApp: { capable: true, title: site.name, statusBarStyle: 'default' },
  formatDetection: { telephone: false },
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    siteName: `${site.name} (${site.legalName})`,
    locale: 'en_NG',
    url: '/'
  },
  twitter: { card: 'summary_large_image' },
  robots: { index: true, follow: true },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION ? { 'msvalidate.01': process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION } : undefined
  }
}

// Gold (Innovation Gold) browser chrome and status bar, so the phone's own icons stay readable, and full-bleed under phone notches so the
// bottom tab bar can sit inside the safe area like a native app.
export const viewport: Viewport = {
  themeColor: '#eacd12',
  colorScheme: 'light',
  viewportFit: 'cover'
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en-NG" className={`${display.variable} ${body.variable}`}>
      <body className="min-h-dvh antialiased max-lg:pb-[calc(4.25rem+env(safe-area-inset-bottom))]">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-navy focus:px-5 focus:py-3 focus:text-white"
        >
          Skip to content
        </a>
        <JsonLd data={[organizationLd, websiteLd]} />
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <SupportChat />
        <MobileTabBar />
      </body>
    </html>
  )
}
