/**
 * Editorial product content: crawlable copy that answers buyer questions (audit §10, §11).
 * Capabilities are taken from what the AccessEMR codebase actually does; keep them factual.
 * The API supplies name, status, category and short features; this file adds the depth.
 */
export type IconName =
  | 'stethoscope'
  | 'pill'
  | 'receipt'
  | 'video'
  | 'flask'
  | 'users'
  | 'clipboard'
  | 'bed'
  | 'baby'
  | 'shield'
  | 'boxes'
  | 'truck'
  | 'alert'
  | 'wallet'
  | 'building'
  | 'file'
  | 'activity'
  | 'barcode'
  | 'sparkles'
  | 'wifi'
  | 'lock'
  | 'history'
  | 'calendar'
  | 'smartphone'

export type ProductDetail = {
  slug: string
  seoTitle: string
  icon: IconName
  headline: [string, string] // [plain, accent word(s)]
  summary: string
  audience: string[]
  problem: string
  capabilities: { icon: IconName; title: string; body: string }[]
  connects: string
  faqs: { q: string; a: string }[]
}

export const productDetails: Record<string, ProductDetail> = {
  'accessemr-platform': {
    slug: 'accessemr-platform',
    seoTitle: 'AccessEMR: Electronic Medical Records for African Hospitals',
    icon: 'stethoscope',
    headline: ['One record for every', 'patient visit.'],
    summary:
      'AccessEMR is an electronic medical record (EMR) for African hospitals and clinics. Registration, triage, consultation, admission, orders and discharge all live on one longitudinal patient record that every department can see.',
    audience: ['Hospitals and specialist centres', 'Primary care clinics', 'Maternity and paediatric units', 'Hospital groups with several facilities'],
    problem:
      'Paper folders and disconnected systems mean a doctor rarely sees the whole patient. Vitals sit at the nursing station, results in the lab, and prescriptions on a pad. AccessEMR puts them on one chart, in real time.',
    capabilities: [
      { icon: 'users', title: 'Registration and intake', body: 'Register patients at the desk or through public sign-up forms, capture consent once, and reuse demographics and insurance details in every department.' },
      { icon: 'activity', title: 'Triage and vitals', body: 'Nurses record vitals that appear on the clinician’s screen immediately, with corrections tracked rather than overwritten.' },
      { icon: 'clipboard', title: 'Structured clinical notes', body: 'Specialty-aware note templates, history, diagnoses (ICD-10) and addenda. Optional AI drafting turns a consultation into a note the doctor reviews and signs.' },
      { icon: 'bed', title: 'Admissions and beds', body: 'Admission orders, bed requests and allocation across units, rooms and beds, through to discharge notes and summaries.' },
      { icon: 'baby', title: 'Antenatal and paediatrics', body: 'Pregnancy episodes, antenatal and postnatal visits, delivery records with APGAR, growth charts and immunisation schedules.' },
      { icon: 'shield', title: 'Roles, permissions and audit', body: 'Every role sees only what it needs. Every change to a record is logged with who made it and when.' }
    ],
    connects:
      'Orders written in AccessEMR go straight to Access Lab and Access Pharmacy, and every billable event posts to Access Billing. Patients can view visit summaries and prescriptions in the patient portal.',
    faqs: [
      { q: 'What is AccessEMR?', a: 'AccessEMR is an electronic medical record platform built by Access Providence Healthcare Systems (Access PHS) for hospitals, clinics, labs and pharmacies in Africa. It keeps one longitudinal record per patient across registration, consultation, orders, admission and billing.' },
      { q: 'Does AccessEMR work when the internet connection drops?', a: 'Connectivity drops are routine in many facilities, so the platform is designed to keep clinical work going through them. Ask us about the deployment option that fits your facility’s network.' },
      { q: 'Can we run AccessEMR in more than one facility?', a: 'Yes. One deployment can serve several facilities, units and departments, each with its own staff roles and permissions.' },
      { q: 'Can we start with one module?', a: 'Yes. AccessEMR, Access Pharmacy, Access Billing, Access Telemedicine and Access Lab each ship standalone and connect when you add more.' }
    ]
  },
  'access-pharmacy': {
    slug: 'access-pharmacy',
    seoTitle: 'Access Pharmacy: Pharmacy Management and Drug Inventory Software',
    icon: 'pill',
    headline: ['Every dose,', 'in stock and safe.'],
    summary:
      'Access Pharmacy is pharmacy management software for hospital and community pharmacies: prescriptions, dispensing, stock, batches and expiry in one workflow, connected to clinical orders and billing.',
    audience: ['Hospital pharmacies', 'Community and retail pharmacies', 'Multi-store pharmacy groups'],
    problem:
      'Stock-outs, expired batches and transcription errors cost money and put patients at risk. Access Pharmacy shows live stock as it is dispensed and checks each prescription before it reaches the counter.',
    capabilities: [
      { icon: 'alert', title: 'Prescribing safety checks', body: 'Interaction, pregnancy and allergy checks run when a drug is prescribed, with clear alerts and recorded override reasons.' },
      { icon: 'boxes', title: 'Live stock and expiry', body: 'Stock levels update as items are dispensed, with low-stock, expiring and expired views by batch and location.' },
      { icon: 'truck', title: 'Store requisitions', body: 'Move stock between stores and wards with request, review, acknowledge and fulfil steps.' },
      { icon: 'clipboard', title: 'Dispensing queue', body: 'Medication orders arrive in real time from the clinic. Approve, decline or issue with a full history.' },
      { icon: 'file', title: 'Bulk product import', body: 'Load your catalogue and opening stock from a spreadsheet instead of typing it in.' },
      { icon: 'wallet', title: 'Billing built in', body: 'Dispensed items post to the patient’s bill automatically, so nothing leaves the shelf unbilled.' }
    ],
    connects:
      'In a hospital, Access Pharmacy receives prescriptions from AccessEMR and posts charges to Access Billing. A community pharmacy can run it on its own as a retail pharmacy system.',
    faqs: [
      { q: 'Can Access Pharmacy run without AccessEMR?', a: 'Yes. Standalone pharmacies use it for stock, dispensing and sales without the clinical modules.' },
      { q: 'How are drug interactions checked?', a: 'Each prescription is checked against the patient’s current medicines, recorded allergies and pregnancy status using a curated rule set. Alerts support the prescriber’s judgement and never replace it.' },
      { q: 'Does it track batches and expiry dates?', a: 'Yes. Stock is tracked by batch with expiry dates, and items close to expiry are flagged before they are wasted.' }
    ]
  },
  'access-billing': {
    slug: 'access-billing',
    seoTitle: 'Access Billing: Hospital Billing and HMO Claims Software',
    icon: 'receipt',
    headline: ['Clinical activity,', 'billed correctly.'],
    summary:
      'Access Billing is hospital billing software that prices every clinical event as it happens. It turns consultations, tests and medicines into accurate invoices and HMO (health insurance) claims.',
    audience: ['Hospital finance and billing teams', 'Clinics serving HMO patients', 'Diagnostic centres'],
    problem:
      'Revenue leaks when services are delivered but never billed, or when claims are rejected for the wrong tariff. Access Billing prices each item against the right price list the moment it is ordered.',
    capabilities: [
      { icon: 'receipt', title: 'Automatic invoicing', body: 'Encounters, lab and imaging orders and dispensed medicines become invoice items without manual entry.' },
      { icon: 'building', title: 'HMO plans and tariffs', body: 'Manage insurers, their plans and plan-specific tariffs so each patient is billed at the correct rate.' },
      { icon: 'wallet', title: 'Payment status on orders', body: 'Track pending, part-paid and paid orders, so departments know what is cleared to proceed.' },
      { icon: 'history', title: 'Debtors and reconciliation', body: 'See outstanding balances and reconcile payments against invoices with reports for finance.' }
    ],
    connects:
      'Access Billing reads directly from AccessEMR, Access Pharmacy and Access Lab, so the bill is complete when the patient reaches the cashier.',
    faqs: [
      { q: 'Does Access Billing support HMO claims?', a: 'Yes. You can set up HMOs, their plans and tariffs, and bill each enrolled patient against the right plan.' },
      { q: 'Can patients pay invoices online?', a: 'Access PHS clients can settle Access PHS invoices online on this website. Ask us about online payment options for your own patients.' }
    ]
  },
  'access-telemedicine': {
    slug: 'access-telemedicine',
    seoTitle: 'Access Telemedicine: Video Consultations Linked to the EMR',
    icon: 'video',
    headline: ['Consultations that', 'reach further.'],
    summary:
      'Access Telemedicine connects clinicians and patients over HD video, with notes and prescriptions written straight into the same AccessEMR record used at the bedside.',
    audience: ['Hospitals offering remote follow-up', 'Specialists consulting across sites', 'Outreach and rural programmes'],
    problem:
      'Travel and queues keep patients from follow-up care, and video calls on consumer apps leave nothing in the medical record. Access Telemedicine keeps the visit and the record together.',
    capabilities: [
      { icon: 'video', title: 'HD video consultations', body: 'Scheduled or on-demand video visits between clinicians and patients.' },
      { icon: 'clipboard', title: 'Notes in the record', body: 'Findings and diagnoses are documented in AccessEMR during the call.' },
      { icon: 'pill', title: 'Synchronised prescriptions', body: 'Prescriptions written during the call go to the pharmacy like any other order.' },
      { icon: 'calendar', title: 'Booking and reminders', body: 'Appointments are booked against clinician schedules.' }
    ],
    connects: 'Telemedicine visits use the same patient record, pharmacy queue and billing as in-person visits.',
    faqs: [
      { q: 'Do patients need to install an app?', a: 'Talk to us about the patient joining options available for your facility.' }
    ]
  },
  'access-lab': {
    slug: 'access-lab',
    seoTitle: 'Access Lab: Laboratory Information System for African Labs',
    icon: 'flask',
    headline: ['From sample to result,', 'fully traced.'],
    summary:
      'Access Lab is laboratory information software that turns test ordering, sample collection, result entry and result delivery into one auditable workflow.',
    audience: ['Hospital laboratories', 'Standalone diagnostic labs', 'Lab and radiology centres'],
    problem:
      'Lost samples, transcription errors and slow result delivery delay treatment. Access Lab tracks each sample from collection to verified result and sends the result back to the chart.',
    capabilities: [
      { icon: 'barcode', title: 'Sample chain of custody', body: 'Collect, label and track every sample against its order.' },
      { icon: 'activity', title: 'Reference ranges', body: 'Results are entered against test templates with reference ranges, so abnormal values stand out.' },
      { icon: 'alert', title: 'Corrections, not overwrites', body: 'A wrong result is marked “entered in error” with a reason, keeping a complete audit trail.' },
      { icon: 'boxes', title: 'Panels and templates', body: 'Build test panels and result templates for your lab’s menu.' },
      { icon: 'file', title: 'Result delivery', body: 'Completed results return to the clinician’s chart and can be sent to the patient.' }
    ],
    connects: 'Lab orders come straight from AccessEMR consultations, and each test is billed through Access Billing.',
    faqs: [
      { q: 'Is Access Lab available now?', a: 'Access Lab is in beta with selected facilities. Book a demo to join the programme.' },
      { q: 'Can a standalone lab use Access Lab?', a: 'Yes. Diagnostic labs can run the laboratory module without the full hospital suite.' }
    ]
  }
}

export const generalFaqs = [
  {
    q: 'What does Access PHS do?',
    a: 'Access Providence Healthcare Systems (Access PHS) builds digital health infrastructure for African healthcare: an electronic medical record (AccessEMR), pharmacy management (Access Pharmacy), hospital billing (Access Billing), telemedicine (Access Telemedicine) and laboratory software (Access Lab).'
  },
  {
    q: 'Who is Access PHS for?',
    a: 'Hospitals, clinics, diagnostic labs, pharmacies and hospital groups, starting in Nigeria and West Africa.'
  },
  {
    q: 'Where is Access PHS based?',
    a: 'Access PHS is headquartered in Victoria Island, Lagos, Nigeria.'
  },
  {
    q: 'How do we get started?',
    a: 'Book a demo. We run a 30-minute session on a working system, then plan your rollout, staff training and go-live with your team.'
  }
]
