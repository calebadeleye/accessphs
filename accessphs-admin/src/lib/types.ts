export type Area = 'content' | 'leads' | 'conversations' | 'campaigns' | 'hiring' | 'billing' | 'users' | 'audit'

export type Me = {
  id: number
  name: string
  email: string
  phone: string | null
  role: string
  status: 'invited' | 'active' | 'suspended'
  areas: string[]
  lastLoginAt: string | null
  twoFactorEnabled: boolean
  /** The role requires two-factor (it can't be turned off). */
  twoFactorRequired: boolean
  /** The role requires two-factor and it isn't on yet: only /security works until it is. */
  twoFactorSetupRequired: boolean
}

export type Paged<T> = { data: T[]; meta: { page: number; perPage: number; total: number; lastPage: number } }
export type One<T> = { data: T }

export type FormState = { ok: boolean; message?: string; fieldErrors?: Record<string, string>; at?: number } | null

export type UserRef = { id: number; name: string } | null

export type Lead = {
  id: string; reference: string; name: string; organisation: string; email: string; phone: string | null
  interest: string; facility_type: string | null; message: string | null; source: string
  status: 'new' | 'contacted' | 'qualified' | 'adopted' | 'closed'; owner: UserRef; owner_id: number | null
  notes: string | null; created_at: string; status_changed_at: string | null
}

export type Message = { id: number; sender: 'visitor' | 'staff'; body: string; created_at: string; user: UserRef }
export type Conversation = {
  id: string; reference: string; name: string | null; email: string; topic: string; status: 'open' | 'closed'
  assignee: UserRef; last_message_at: string; messages_count?: number; messages?: Message[]
}

export type Testimonial = {
  id: number; name: string; email: string | null; organisation: string | null; role: string | null
  audience: 'PATIENT' | 'HEALTHCARE'; facility_type: string | null; quote: string
  status: 'pending' | 'approved' | 'rejected'; rejection_reason: string | null; created_at: string
}

export type CollectionItem = { id: number; collection: string; fields: Record<string, string | null>; sort: number; published: boolean }

export type Category = { id: number; name: string; slug: string; sort: number }
export type Product = {
  id: number; slug: string; chip: string; name: string; product_category_id: number; category?: Category
  deployment: string; price: string; status: 'live' | 'beta' | 'coming_soon'; description: string; features: string[]
  logo_url: string | null; banner_url: string | null; screenshots: string[]; video_url: string | null; published: boolean; sort: number
}

export type Article = {
  id: number; slug: string; title: string; category: string; author: string; status: 'DRAFT' | 'PUBLISHED'
  published_at: string | null; body: string; tags: string[]; photo_url: string | null
  meta_title: string | null; meta_description: string | null; og_image: string | null; updated_at: string
}

export type Resource = {
  id: number; slug: string; title: string; type: string; access: 'GATED' | 'OPEN'; summary: string
  file_path: string | null; file_url: string | null; published: boolean; downloads: number; download_requests_count?: number; updated_at: string
}

export type Career = {
  id: number; slug: string; role: string; department: string; location: string; type: string; status: 'OPEN' | 'CLOSED'
  description: string; requirements: string[]; max_applications: number | null; closes_at: string | null; applications_count?: number
}

export type Application = {
  id: string; reference: string; career_id: number; career?: { id: number; role: string; slug: string }
  name: string; email: string; phone: string | null; linkedin: string | null; cover_letter: string | null
  cv_original_name: string; stage: 'applied' | 'screening' | 'interview' | 'offer' | 'hired'
  status: 'active' | 'rejected'; interview_at: string | null; notes: string | null; created_at: string
}

export type Client = {
  id: number; name: string; billing_email: string; contact_name: string | null; phone: string | null
  address: string | null; notes: string | null; invoices_count?: number
}

export type Payment = {
  id: string; invoice_id: string; provider: 'paystack' | 'manual'; reference: string
  status: 'pending' | 'success' | 'failed' | 'abandoned'; amount_minor: number; currency: string; payer_email: string
  channel: string | null; gateway_response: string | null; paid_at: string | null; created_at: string
  invoice?: { id: string; reference: string; client?: { id: number; name: string } }
}

export type Invoice = {
  id: string; reference: string; client_id: number; description: string; currency: string
  status: 'draft' | 'open' | 'paid' | 'void'; displayStatus: 'draft' | 'open' | 'paid' | 'void' | 'expired'; void_reason: string | null
  amount: number; amountPaid: number; amountDue: number; issuedAt: string; dueAt: string; payBy: string | null
  sentAt: string | null; lastRemindedAt: string | null; paidAt: string | null
  client: { id: number; name: string; billing_email: string } | null; payLink: string; payments?: Payment[]
}

export type StaffUser = Me
export type Role = { id: string; label: string; areas: string[] }

export type AuditEntry = {
  id: number; action: string; subject_type: string | null; subject_id: string | null
  context: Record<string, unknown> | null; ip: string | null; created_at: string; user: { id: number; name: string; email: string } | null
}

// Email marketing
export type ContactStatus = 'subscribed' | 'unsubscribed' | 'bounced'
export type ContactSource = 'manual' | 'import' | 'website'
export type Contact = {
  id: number
  email: string
  name: string | null
  organisation: string | null
  tags: string[] | null
  status: ContactStatus
  source: ContactSource
  consent_at: string | null
  consent_note: string | null
  unsubscribed_at: string | null
  unsubscribe_reason: string | null
  lists: { id: number; name: string }[]
  created_at: string
}
export type ContactStats = { subscribed: number; unsubscribed: number; bounced: number; tags: string[] }
export type ContactList = { id: number; name: string; description: string | null; contacts_count?: number; subscribed_count: number }
export type EmailTemplate = { id: number; name: string; subject: string; preheader: string | null; body: string; updated_at: string }
export type Audience = { all: boolean; lists: number[]; tags: string[]; sources: ContactSource[] }
export type CampaignStatus = 'draft' | 'scheduled' | 'sending' | 'sent' | 'cancelled'
export type Campaign = {
  id: number
  name: string
  subject: string | null
  preheader: string | null
  body?: string | null
  audience: Audience | null
  status: CampaignStatus
  scheduled_at: string | null
  started_at: string | null
  finished_at: string | null
  recipients_count: number
  sent_count: number
  failed_count: number
  author: { id: number; name: string } | null
  created_at: string
  updated_at: string
  progress?: { pending: number; sent: number; failed: number; skipped: number }
}
export type CampaignRecipient = { id: number; email: string; status: 'pending' | 'sent' | 'failed' | 'skipped'; error: string | null; sent_at: string | null }
