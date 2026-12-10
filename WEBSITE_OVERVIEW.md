# accessphs.com: what the website and its backend do

**Short version:** accessphs.com is **not the EMR**. It is the company's marketing website, with an admin back office (CMS, CRM, invoicing, email marketing and hiring) on its own **separate backend**. The EMR (repo `access-emr` + the Rails backend `access-emr-core`) is a different product, hosted at `*.accessemr.app` (e.g. `staging.accessemr.app`). The website only *shows screenshots* of it.

So "rebuild the whole thing" means **two systems**:

| | Website (accessphs.com) | EMR product |
|---|---|---|
| Frontend | React + Vite SPA, React Router, TanStack Query, react-hook-form + zod/JSON-schema. **No source repo shared yet.** | `accessphs/access-emr` (React CRA) — shared |
| Backend | **Laravel (PHP 8.3) on nginx** at `https://accessapi.doktalive.com/api`. Rate-limited to 60 requests/min. **Not shared.** | Rails `access-emr-core`. **Not shared.** See [BACKEND_OVERVIEW.md](BACKEND_OVERVIEW.md) |
| Auth | Bearer token (`Authorization: Bearer …`), admin users only | devise_token_auth headers, staff + patients |
| Hosting | Static site behind Cloudflare. The API URL is injected at runtime via `/config.js` → `window.__RUNTIME_CONFIG__.apiBaseUrl` | Per-hospital hosts |

Third-party services on the site: **Paystack** (invoice payments), **Tawk.to** (live chat), self-hosted **Umami** analytics + session recorder (`analytics.doktalive.com`), and Google Fonts (IBM Plex Sans/Mono).

> The `doktalive.com` domain hosting the API and analytics suggests a third party built or runs the site. Confirm who owns that infrastructure and its data, and get the Laravel source and DB dump as part of the handover.

---

## 1. Public website (no login)

Pages: Home, About, Products (+ `/products/:slug`), Milestones, Newsroom (+ `/newsroom/:slug`), Careers (+ `/careers/:slug`), Contact, Make a payment (+ `/make-payment/callback`). There's also a light/dark theme toggle.

**All page content is served by the API, not hard-coded:**

| Endpoint | Feeds |
|---|---|
| `GET /marketing/stats` | Homepage stats (uptime, queries, facilities, accuracy) |
| `GET /marketing/products`, `/products/categories`, `/products/:id` | The 5 products (EMR, Pharmacy, Billing, Telemedicine, Lab) and their details |
| `GET /marketing/how-it-works`, `/pillars`, `/values`, `/leadership`, `/milestones` | Home/About/Milestones sections |
| `GET /marketing/news`, `/news/:id` | Newsroom (categories: Rollout, Engineering, Product) |
| `GET /marketing/testimonials` · `POST /marketing/testimonials` | Testimonials and "Share your experience" (stays pending until an admin approves it) |
| `GET /marketing/careers` · `POST /marketing/careers/:id/apply` (multipart, CV upload) | Job board and applications |
| `GET /marketing/resources` · `POST /marketing/resources/:id/download` | Gated downloads (probably capture a lead first) |
| `POST /marketing/leads` | Contact / "Book a demo" form (name, organisation, work email, product interest, NDPR consent) |
| `GET /marketing/invoices/lookup?reference&email` | "Make a payment": find an invoice by number (+ optional email) |
| `POST /marketing/invoices/:id/actions/pay` | Starts a Paystack transaction and redirects to Paystack |
| `GET /marketing/invoices/payment-status` | Paystack callback page checks the result |

## 2. Admin back office (`/admin`, login required)

Auth: `/admin/auth/login`, `logout`, `me` (GET/PUT profile), `change-password`, `forgot-password`, `accept-invite` (admins are invited). The bundle also has a **reset PIN** action, so some admin actions may need a second PIN.

| Module | What it does | Actions beyond CRUD |
|---|---|---|
| **Dashboard** | `GET /admin/dashboard` summary | |
| **Leads (CRM)** | Enquiries from the contact form | assign-owner, mark-contacted → qualified → adopted / closed |
| **Clients** | Customer facilities (who gets invoiced) | |
| **Invoices** | Bill clients; `/stats` | send, send-reminder, mark-paid, void |
| **Payments** | Paystack payments matched to invoices | re-reconcile |
| **Products** + **Categories** | Website product catalogue | unpublish |
| **News** | Newsroom articles (rich text, images via `/admin/uploads`) | |
| **Resources** | Downloadable assets | unpublish |
| **Testimonials** | Moderation queue | approve, reject |
| **Careers** + **Applications** | Job posts and hiring pipeline (ATS) | close job; advance-stage, schedule-interview, reject |
| **Email marketing** | Sending addresses (verify domain/sender), templates (with merge tags, send-test), contact lists (CSV import, segments, contacts), campaigns | duplicate, send |
| **Users** + **Roles** | Admin staff; `/stats`. Role names in the bundle include admin, marketing, hr | change-role, suspend, reinstate, reset-password, reset-pin |
| **Audit logs** | Who did what | |

The full route list is in [WEBSITE_ENDPOINTS.txt](WEBSITE_ENDPOINTS.txt).

**API conventions:** JSON `{ data: … }` responses. Lists return `{ data, meta }` (paginated). Errors return `{ message, errors }`, with 422 for validation (Laravel-style) and 401 to log out. State changes use `POST /resource/:id/actions/<verb>`. Files go up as multipart.

---

## 3. What the rebuild needs

1. **Ask for the website source and the Laravel API source + database**, and Paystack, Tawk.to, email-provider and Cloudflare account access. Without the DB you lose leads, clients, invoices, payment history, applicants and articles.
2. **Website backend scope:**
   - CMS content types (products, news, resources, testimonials, careers, about sections, stats)
   - Leads CRM
   - Client invoicing with Paystack checkout and webhook reconciliation
   - Applicant tracking with file uploads
   - Email campaigns (needs a sending provider, sender/domain verification and unsubscribe handling)
   - Admin users with roles, PIN, invites and an audit log
3. **Compliance:** the site collects personal data (leads, CVs, payer emails) under NDPR. Keep the consent capture and set retention rules.
4. **SEO:** it's a client-rendered SPA with `<link rel=canonical>` and per-page meta tags. A rebuild with server-side rendering or static generation (e.g. Next.js/Astro) would index better. Keep the same URLs (`/products/:slug`, `/newsroom/:slug`, `/careers/:slug`) so existing links still work.
5. **Keep the two backends separate.** The website's invoices are *Access PHS billing its client facilities*. They are unrelated to the EMR's patient invoices and HMO billing.
