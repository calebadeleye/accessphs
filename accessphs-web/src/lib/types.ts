/** Shapes of the public `/marketing/*` API (same contract as the current Laravel API). */

export type Stat = { id: string; label: string; value: string }

export type ProductStatus = 'live' | 'beta' | 'coming_soon'

export type Product = {
  id: string
  chip: string
  name: string
  category: string
  categorySlug: string
  deployment: string
  price: string
  status: ProductStatus
  description: string
  features: string[]
  logoUrl: string | null
  bannerUrl: string | null
  screenshots: string[]
  videoUrl: string | null
}

export type JourneyStep = { id: string; title: string; description: string }
export type Value = { id: string; title: string; description: string }
export type Leader = { id: string; name: string; role: string; bio: string; photoUrl: string | null }
export type Milestone = { id: string; year: string; heading: string; body: string }

export type NewsArticle = {
  id: string
  title: string
  slug: string
  category: string
  author: string
  published: string
  status: string
  body: string
  tags: string[]
  photoUrl: string | null
  metaTitle: string | null
  metaDescription: string | null
  ogImage: string | null
  createdAt: string
}

export type Testimonial = {
  id: string
  name: string
  organisation: string | null
  role: string | null
  audience: 'PATIENT' | 'HEALTHCARE'
  facilityType: string | null
  quote: string
  submittedAt: string
}

export type Career = {
  id: string
  role: string
  department: string
  location: string
  type: string
  status: 'OPEN' | 'CLOSED'
  description: string
  requirements: string[]
}

export type Resource = {
  id: string
  title: string
  type: string
  access: 'GATED' | 'OPEN'
  summary: string
  fileUrl: string | null
  updated: string
}

export type InvoiceStatus = 'open' | 'paid' | 'void' | 'expired' | 'unavailable'

export type Invoice = {
  id: string
  reference: string
  clientName: string
  description: string
  currency: string
  amount: number
  amountDue: number
  issuedAt: string
  dueAt: string
  status: InvoiceStatus
  paidAt?: string | null
  receiptUrl?: string | null
}

/** Result of a form submission, rendered by the client form components. */
export type FormResult =
  | { ok: true; reference?: string; message?: string }
  | { ok: false; message: string; fieldErrors?: Record<string, string> }
