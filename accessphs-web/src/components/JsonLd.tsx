import { site } from '@/lib/site'

/** Renders schema.org structured data. `<` is escaped so content can never close the script tag. */
export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}

export const organizationLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${site.url}/#organization`,
  name: site.legalName,
  alternateName: [site.name, 'AccessPHS', 'Access Providence Healthcare Systems Ltd'],
  url: site.url,
  logo: `${site.url}/brand/logo-mark.png`,
  description: site.description,
  email: site.email,
  telephone: site.phone,
  address: {
    '@type': 'PostalAddress',
    streetAddress: site.address.street,
    addressLocality: site.address.city,
    addressCountry: site.address.countryCode
  },
  areaServed: ['Nigeria', 'West Africa', 'Africa'],
  knowsAbout: [
    'Electronic medical records',
    'Hospital management software',
    'Pharmacy management software',
    'Hospital billing and HMO claims',
    'Telemedicine',
    'Laboratory information systems'
  ],
  sameAs: [site.social.linkedin, site.social.x].filter(Boolean)
}

export const websiteLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${site.url}/#website`,
  url: site.url,
  name: `${site.name} | ${site.legalName}`,
  publisher: { '@id': `${site.url}/#organization` }
}

export function faqLd(faqs: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }))
  }
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: `${site.url}${it.path}` }))
  }
}
