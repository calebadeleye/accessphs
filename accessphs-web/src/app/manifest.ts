import type { MetadataRoute } from 'next'
import { site } from '@/lib/site'

/** Lets phones "Add to Home Screen" and open the site full-screen like an app, in brand colours. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${site.name}: ${site.legalName}`,
    short_name: site.name,
    description: site.description,
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#eacd12',
    icons: [
      { src: '/app-icon/192', sizes: '192x192', type: 'image/png' },
      { src: '/app-icon/512', sizes: '512x512', type: 'image/png' },
      { src: '/app-icon/512', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
    ]
  }
}
