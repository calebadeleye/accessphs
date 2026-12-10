# Access PHS API

The backend for the new accessphs.com website (`../accessphs-web`) and the admin back office. It replaces the old Laravel API at `accessapi.doktalive.com` and keeps the same `/marketing/*` contract, so the website works unchanged.

It is built on Laravel 13 (PHP 8.3) with Sanctum bearer tokens. It uses SQLite locally and MySQL or PostgreSQL in production.

## Run it locally

```bash
composer install
cp .env.example .env && php artisan key:generate
php artisan migrate --seed        # imports today's website content + test invoices
php artisan serve --port=8000
```

Then, in `../accessphs-web/.env.local`:

```
ACCESSPHS_API_URL=http://127.0.0.1:8000/api
SITE_REVALIDATE_SECRET=<same value as the API's SITE_REVALIDATE_SECRET>
```

To create the first back-office admin, run this command. It prints a one-time set-password link:

```bash
php artisan accessphs:create-admin you@accessphs.com "Your Name"
```

Locally, emails are written to `storage/logs/laravel.log` (`MAIL_MAILER=log`).

Run the tests:

```bash
php artisan test
```

The 24 feature tests cover forms, chat, moderation, CV uploads, Paystack (faked), the webhook, staff auth, roles and invoicing.

## What it does

### Public API: `/api/marketing/*`

The Next.js server calls these endpoints; browsers never do. Response shapes match `accessphs-web/src/lib/types.ts`.

| Endpoint | Notes |
|---|---|
| `GET stats, how-it-works, values, pillars, leadership, milestones` | Small CMS lists (one `collection_items` table) |
| `GET products`, `products/categories`, `products/{slug}` | Only published products |
| `GET news`, `news/{slug}` | Drafts and scheduled posts are hidden |
| `GET testimonials` | Only approved ones; submitter emails are never exposed |
| `GET careers`, `resources` | Closed roles stay listed as `CLOSED` so old links still work |
| `POST leads` | Stores the lead, emails the visitor an acknowledgement with a reference (`ENQ-XXXXXX`), and alerts sales |
| `POST conversations` | Website chat. Creates or continues a thread, but only for the same email. Sends a copy to the visitor and an alert to support |
| `POST testimonials` | Goes into the moderation queue |
| `POST careers/{slug}/apply` | Multipart CV upload: PDF or Word, up to 5 MB. Stored on the private disk. Duplicate, closed or full roles are refused |
| `POST resources/{slug}/download` | Records the request and emails a signed link that expires in 72 hours |
| `GET invoices/lookup?reference&email` | Draft invoices are invisible. A wrong number and a wrong email give the same 404 |
| `POST invoices/{id}/actions/pay` | Starts a Paystack checkout and returns `authorizationUrl`. Returns 409 if paid, 422 if void or expired, 503 if Paystack is down. The callback URL must be on `SITE_URL` |
| `GET invoices/payment-status?reference&trxref` | Always re-verifies with Paystack |
| `POST /api/webhooks/paystack` | HMAC-SHA512 signature check, then re-verifies through Paystack's API before changing anything |

Payment safety rules:
- An invoice is marked paid exactly once.
- A payment is applied only if the amount and currency Paystack confirms match what was requested.
- It doesn't matter whether the callback page, the webhook or an admin "re-reconcile" gets there first.
- The payer and billing get a receipt email with a signed, printable receipt page.

Rate limits:
- Forms: 6 per minute and 60 per day per visitor.
- Payments: 15 per minute.
- Login: 5 per minute per email.

The website forwards the visitor's IP using the shared site key, so limits apply per visitor, not per server.

### Admin API: `/api/admin/*`

All endpoints need `Authorization: Bearer <token>`, obtained from `POST /api/admin/auth/login`. Tokens expire after 12 hours.

| Role | Areas |
|---|---|
| admin | everything, including users and the audit log |
| marketing | content (CMS, testimonials, uploads), leads, chat, email campaigns |
| sales | leads, chat |
| hr | careers, applications |
| finance | clients, invoices, payments |

The modules are:
- **Auth:** login, logout, me, change password, forgot or reset password, and accepting an invite.
- **Two-factor sign-in:** authenticator-app codes (RFC 6238) with 8 one-time recovery codes. Roles listed in `TWO_FACTOR_REQUIRED_ROLES` (default `admin,finance`) get `403 two_factor_setup_required` from everything except the auth endpoints until they turn it on. With 2FA on, login returns `{ twoFactor: true, challenge }` and `POST /auth/two-factor-challenge` exchanges the challenge plus a code (or recovery code) for a token. Admins can reset it for someone who lost their phone.
- **Dashboard:** trimmed to each role's areas.
- **CMS:** collections with reordering, products, categories, news (draft, publish and schedule), resources (private files and download log) and testimonial moderation (approve with light edits, or reject). Image uploads go to the public disk.
- **Leads:** a pipeline that enforces its order (new → contacted → qualified → adopted, or closed), with owners and notes.
- **Chat inbox:** reply (the reply is emailed to the visitor), assign and close.
- **Hiring:** jobs, applications, CV download (logged), advancing stages, scheduling interviews (emails the candidate) and rejecting (polite email).
- **Billing:**
  - Clients and invoices (draft → sent → paid or void).
  - Invoice references look like `INV-2026-0001-K7Q2`; the random suffix stops people guessing invoice numbers.
  - Amounts lock once an invoice is sent.
  - Staff can send reminders (at most once a day), mark payments made by bank transfer (part or full) and void invoices that have no payments.
  - Payments can be re-checked with Paystack.
- **Email marketing:**
  - Contacts record how each person consented. Unsubscribed and bounced contacts stay as a suppression list: imports and staff never re-subscribe them.
  - CSV import (header row; `email` required), lists and tags. The website contact form has an optional opt-in box.
  - Templates and campaigns are Markdown with merge tags such as `{{first_name|there}}`, wrapped in a branded layout with an unsubscribe footer.
  - Audience: everyone, or any of the chosen lists or tags, optionally narrowed by source. Live count, preview, test send (max 5 addresses), send now or schedule, stop while sending, per-recipient report.
  - Sending is queued and rate limited (`CAMPAIGN_SEND_PER_MINUTE`). Every email carries RFC 8058 one-click `List-Unsubscribe` headers, which Gmail and Yahoo require for bulk mail.
  - Public: `GET/POST /api/marketing/unsubscribe/{token}`, `.../resubscribe`, and `.../one-click` (called by mail providers).
- **Users:** invite by email (the link is valid for 72 hours), change role, suspend (immediately revokes tokens), reinstate, and send a password reset. There must always be at least one active admin.
- **Audit log:** every back-office change, sign-in and failed sign-in.

Lists return `{ data, meta: { page, perPage, total, lastPage } }` and accept `?q=`, `?page=`, `?perPage=` and module filters. Validation errors are Laravel-standard 422 `{ message, errors }`.

### The website updates on its own

When content changes in the CMS, the API calls `POST {SITE_URL}/api/revalidate` with the affected cache tags, such as `news` or `product:accessemr-platform`. The edit then shows on the next page view instead of after the cache expires.

### Times

The database stores every instant in UTC. Send ISO 8601 times with an offset, for example `2026-12-07T12:00:00+01:00`, or in UTC. The `StoresUtc` model trait converts offsets before saving; Eloquent on its own would save the wall-clock time as UTC. Date-only fields (`due_at`, `issued_at`, `pay_by`) take `YYYY-MM-DD` and keep that calendar day.

## Going live

1. Set up a database (MySQL or PostgreSQL), mail (SES, Postmark, Resend or SMTP) and a queue worker:
   - `QUEUE_CONNECTION=database`
   - run `php artisan queue:work`
   - run `php artisan schedule:run` every minute
2. Set `PAYSTACK_SECRET_KEY`. In the Paystack dashboard, set the webhook URL to `https://<api-host>/api/webhooks/paystack`.
3. Set `SITE_URL`, `ADMIN_URL`, `SITE_REVALIDATE_SECRET` (the same value on the website) and the `INBOX_*` addresses.
   For campaigns also set `CAMPAIGN_FROM_ADDRESS`, `COMPANY_POSTAL_ADDRESS`, and SPF, DKIM and DMARC records for the sending domain; without them bulk mail lands in spam.
4. Run `php artisan migrate --force`, then `php artisan db:seed --class=ContentSeeder --force` to import the current site content. The demo-invoice seeder does nothing in production.
5. Run `php artisan accessphs:create-admin` and invite the rest of the team from the back office.
6. Migrate the old system's data: leads, clients, invoices, payment history, applicants and articles. This needs the database dump from whoever runs `accessapi.doktalive.com` (see `../WEBSITE_OVERVIEW.md`).

## Not built yet

- **Bounce and complaint handling.** The `bounced` status exists, but nothing sets it automatically. Once a mail provider is chosen, add its webhook to mark bounces and spam complaints.
- **Open and click tracking** for campaigns. Left out on purpose for privacy; it can be added with the provider's tracking.
- **Data from the old system** (see Going live, step 6).
