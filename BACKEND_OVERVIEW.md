# AccessEMR: what the backend does

> This covers the **EMR product**. The public website **accessphs.com** runs on a separate Laravel backend. See [WEBSITE_OVERVIEW.md](WEBSITE_OVERVIEW.md).

## The backend is not in these repos

| Repo | What it is |
|---|---|
| `accessphs/access-emr` | **React frontend only** (CRA/craco + TypeScript). Its `server.js` is a small Express server that only serves the built `build/` folder. |
| `accessphs/accessemr-reference` | Reference data (ICD-10, drugs, labs, procedures) and a **TypeScript port of the backend's drug-safety engine**. |
| `access-emr-core` *(named in `.env.example` and the reference repo; not shared and not visible to us)* | **The real backend.** It is a Ruby on Rails API. |

Everything below comes from reading the frontend's ~670 API call sites, its types and its realtime code. You should treat it as the **contract a rebuilt backend must meet**. Internal logic (validations, DB schema, background workers) is inferred and marked so. **Ask the vendor for `access-emr-core`.** Without it you will rebuild business rules by guesswork.

The full route list is in [ENDPOINTS.txt](ENDPOINTS.txt) (about 225 paths, with methods).

---

## 1. Platform and conventions

- **Rails API** under `${REACT_APP_API_URL}/api`.
- **JSON:API** responses (`{ data: { id, type, attributes, relationships }, included, meta.pagination, links }`). Some writes send `application/vnd.api+json`.
- **Auth: `devise_token_auth`.** `POST /auth/sign_in` returns the headers `access-token`, `client`, `uid`, `token-type` and `expiry`. The SPA stores them in cookies and sends them back on every request. Tokens rotate per response. A 401 forces the user to log in again.
  - Login body: `unique_id`, `password`, `login_context: staff|patient`, `staff_portal: admin|clinic`, `unit_id`.
  - Other auth routes: `/auth/password` (forgot/reset), `/auth/unlock` (account lockout), `/invitation` (staff invite accept), `/patient-password/verify|update` (patient portal first login).
  - Login response includes `permissions`, `sidebar_items`, `roles`, `effective_role` and `active_portal`.
- **Multi-tenant by host.** Every request sends `X-Client-Host: window.location.host`. The backend picks the hospital (tenant) from that host. `clients/*` holds per-hospital branding (5 clients today).
- **Authorization: role → permission map** (Pundit-style policies, e.g. `EncounterPolicy#reopen?`). A role has `permissions: { resource: ['manage'|'create'|'edit'|'read'|'reopen'] }` and `sidebar_items`. Roles are editable at `/roles`.
- **Product licensing (SKUs).** The backend env vars `PRODUCT_SKU` / `ENABLED_MODULES` and the `/product_modules` endpoint decide which modules a tenant gets: `core`, `clinical`, `laboratory`, `radiology`, `pharmacy`, `patient_portal`. SKUs: `full_hospital(_portal)`, `diagnostic(_portal)`, `lab_only`, `radiology_only`, `pharmacy_only`. Permissions and routes are filtered by module.
- **Realtime: ActionCable** at `/cable?uid&access-token&client&client_host`. Channels:
  - `ClinicUpdatesChannel` broadcasts "model X changed" events (Rails model names). The FE maps each event to the query caches to refetch.
  - `NotificationsChannel` sends in-app notifications (also REST: `/notifications`, `counts`, `mark_read`, `mark_all_read`).
  - `MedicationOrdersChannel` streams new medication orders to pharmacy.
- **File storage**: `/uploads`, `/consent_forms/upload`, screening photos and archive documents. ActiveStorage is likely.
- **Facility time zone**: the backend `FACILITY_TIME_ZONE` (default Africa/Lagos) defines the facility's "today".
- **Async AI jobs.** The backend needs LLM API keys. Each AI feature has a kill switch. The pattern: `POST …_jobs` returns a job, the FE polls `GET …_jobs/:id` every ~3 s until the job reaches a terminal status.

---

## 2. Functional domains (what the backend actually does)

### Administration and setup
- **Facilities** (`/facilities`, deactivate), **departments**, **specialties**, **units → rooms → beds**, **locations** and **inventory_locations**.
- **Staff**: invite (email token), resend invite, status lifecycle (`active, on_leave, on_notice_period, resigned, redundant, retired, dismissed, pending`).
- **Roles and permissions**, **shifts**, **schedules** (staff rota), **appointment_booking_setting**.
- **Configs**, **codes** (lookup codes), **audits** (audit trail per record), **reports** (`clinic_summary`, `pharmacy_summary`).
- **CSV bulk import**: `/{context}/bulk_import` (e.g. products and stock).

### Patients and registration
- **Patients**: CRUD and search. Patient portal endpoints live under `/patient/*` (own demography, encounters, meds, prescriptions, histories, visit summaries).
- **Registration form templates** (admin-built forms). **Public forms**: `GET /public/registration_forms/:id` and `POST …/submissions` work without login, and staff review them at `/registration_submissions`.
- **Intakes** and **consent forms** (templates, required-for-intake list, preview, upload of signed copies).
- **Archive**: folders and documents, with an audit report.

### Encounters and clinical documentation
- **Appointments**, then **encounters** (`inpatient|outpatient`). An encounter has `update_status`, and complete/reopen is permission-gated.
- **Vitals** (with correction: `/vital_signs/correct`), **allergies**, and **medical, surgical, family and social history**.
- **Notes**, **addendums**, **document_templates** (Liquid templates rendered with patient data), **HPI**, and **discharge notes and summaries**.
- **Admission orders**: bed requests (`/bed_requests/:id/assign_bed`), then bed allocation and discharge.
- **Antenatal/obstetrics**: `pregnancy_episodes`, `anc_visits`, `postnatal_visits`, `anc_form_templates`, `ob_order_sets`, and delivery records (APGAR scoring).
- **Paediatrics**: `patients/:id/growth`, `immunisations`, `immunisation_records`, `vaccines`, `preventive_care`.
- **Screening**: patient screening links (patients fill them in remotely), responses (complete/review/cancel/photo), and AI screening suggestions.
- **Point-of-care tests**, **procedures**, and the **procedure guides** library (with AI draft and "reset to library").

### Orders, diagnostics and results
- **Orders** wrap lab and imaging orders. They carry a `payment_status: pending|partially_paid|paid`.
- **Lab**: `lab_orders` → `lab_samples` (collect) → `lab_results` (enter, edit, `entered_in_error` with reason codes like wrong_patient/wrong_value) → `complete` → `send_results`. It also covers `lab_tests` catalogue, `lab_test_templates`, and `lab_panels` (with reset to default).
- **Radiology**: `imaging_orders` → `imaging_results`, with `imagings` catalogue and `imaging_test_templates`.
- **Blood bank**: `blood_units` (crossmatch, issue, administrations) and `transfusion_requests`.

### Medication and pharmacy
- **Medications (prescriptions)**: create, update_status, `fill`, and `last_order`.
  - **Safety check** (`POST /medications/safety_check`, `GET /medications/:id/safety`): interactions, pregnancy and allergy cross-reactions. Prescribers can override with a reason (`benefit_outweighs_risk`, `tolerated_before`, `will_monitor`…). The engine's logic and data are in `accessemr-reference` (parity-tested against the Ruby engine).
  - **Dose suggestions** come from the reference doses.
- **Drugs** catalogue, with brand/generic search.
- **Medication administrations** (nurse MAR), with notes.
- **Pharmacy**: `dispensings` (statuses `pending|approved|declined|issued`), `products`, `product_inventories` (stock and expiry: `in_stock|low_stock|out_of_stock|expiring`), and `requisitions` between stores (review → acknowledge → fulfill / cancel).

### Billing and HMO (insurance)
- **Invoices** and **invoice_items** (from encounters and orders), plus **charge_items** (price list).
- **HMOs → HMO plans → HMO tariffs** (payer-specific pricing).
- Payment status flows back to orders (lab/imaging work is gated by payment). The FE also has a debtors view.

### AI features (backend calls an LLM)
| Feature | Endpoints |
|---|---|
| Ambient scribe (audio → note) | `scribe_jobs`, `scribe_templates` |
| Structured note templates and prefill | `structured_note_templates`, `encounters/:id/structured_note_prefill`, `structured_note_jobs` |
| Discharge summary draft | `encounters/:id/discharge_summary_jobs`, `discharge_summary_jobs/:id` |
| Patient visit summary / take-home instructions (with translation) | `encounters/:id/patient_summary`, `patient/visit_summaries` |
| Screening suggestions, procedure fill and guide drafts | `encounters/:id/screening_suggestions`, `procedure_fill`, `procedure_guides/draft` |

---

## 3. Notes for the rebuild

1. **Get `access-emr-core`.** The FE gives the API *shape*. It does not give the rules: pricing, payment gating, state machines, policy checks or tenant isolation.
2. **Keep the contract** (JSON:API + devise_token_auth headers + ActionCable channel names). The existing frontend then works against the new backend unchanged. Changing any of these means frontend work too.
3. **Multi-tenancy is by request host.** Decide whether the rebuild uses schema-per-tenant or a `facility_id` column. The backend also uses facility scoping on records.
4. **Reuse `accessemr-reference`** for ICD-10, drugs, lab catalogue and drug-safety rules. Its data is AI-curated and **not clinician-reviewed**, and its procedures library is still a draft.
5. **Status machines to reproduce**: encounters, orders/payment, lab samples and results (incl. entered-in-error), dispensing, requisitions, staff status, screening responses and AI jobs.
6. **Domain catalogue** for a rough data model: the 71 files in `access-emr/src/types/*.type.ts` mirror the backend serializers' attributes.
