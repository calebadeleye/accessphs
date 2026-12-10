# accessphs.com: rebuilt public website (stage 1: frontend)

Next.js 16 (App Router, Cache Components) + TypeScript + Tailwind CSS v4.
Pages are pre-rendered to static HTML and refreshed hourly from the backend, so search engines and AI crawlers read real text, and first loads are fast.

```bash
npm install
cp .env.example .env.local   # optional: ACCESSPHS_API_URL etc.
npm run dev                   # http://localhost:3000
npm run build && npm start    # production
```

## How it maps to the website audit (18 Nov 2026)

| Audit finding | What this build does |
|---|---|
| §1 Loading and performance | Static pre-rendering, self-hosted fonts, no Tawk.to or session-recorder scripts, code-split client components. Content falls back to bundled seed data if the API is down, so pages never load empty. |
| §2 Generic design, weak dark theme | New design system after the approved concept (frosted glass, Schibsted Grotesk + Hanken Grotesk, icon set) in the Access PHS brand colours: Deep Authority blue `#0D1E66` and Innovation Gold `#EACD12`, the same values the AccessEMR product uses. Gold is used for fills and underlines on light backgrounds, and as text only on navy, to keep contrast. Dark/light toggle removed; one refined light theme. |
| §3 No form confirmation | Every form has validation, a clear success state with a reference number and "what happens next". Values are kept on errors. Without a backend in production, forms show an error with phone and email instead of a fake success. |
| §4 Empty newsroom | Newsroom reads the API and falls back to seed articles; each article has title, date, author and a permanent `/newsroom/:slug` URL. |
| §5 Confusing images | Product visuals are built in code (sharp at any size, consistent, legible), not screenshots. |
| §6 Chat duplicates the contact form | Own support panel: question first, contact details only when needed, states that people (not AI) reply, office hours, delivery and retry states. |
| §7 Payment states | Separate messages for invalid, not found, already paid, cancelled, overdue and unavailable; secure Paystack hand-off; callback page for success, pending, failed and unknown. |
| §8 Mobile | Designed mobile-first: full-screen menu, 48px touch targets, no horizontal scroll, compact chat button. |
| §9 Unverified security claims | Removed AES-256, TLS 1.3, HIPAA, GDPR and uptime badges. The page lists only controls the platform has (role-based access, audit trail, encrypted connections, error corrections). Privacy notice added as a **draft for legal review**. |
| §10 Branded search | Full legal name next to "Access PHS" in titles, header, footer and schema; per-page titles, descriptions and canonicals; `sitemap.xml`, `robots.txt`; Google/Bing verification via env. |
| §11 AI discoverability | Organization, WebSite, SoftwareApplication, FAQPage, NewsArticle, JobPosting and BreadcrumbList structured data; crawlable FAQs and buyer-question copy on every product page. |

Still outside the code: set up Search Console and Bing Webmaster Tools, update LinkedIn and directory profiles with the same description, and get the privacy notice reviewed.

## Backend (stage 2)

The backend lives in `../accessphs-api` (Laravel). See its README to run it, then set `ACCESSPHS_API_URL` and `SITE_REVALIDATE_SECRET` in `.env.local`. CMS edits refresh this site's cache through `POST /api/revalidate`.

### Contract

The site reads `{ACCESSPHS_API_URL}/marketing/*` (same shapes as the current Laravel API; see `src/lib/types.ts`):

- `GET /stats, /products, /how-it-works, /values, /leadership, /milestones, /news, /testimonials, /careers, /resources`
- `POST /leads`: must store the lead, **email the visitor an acknowledgement, and notify sales**
- `POST /conversations` (**new**): chat message `{ topic, message, name, email, conversationId? }` → `{ id }`; email a copy to the visitor and route to the team inbox
- `POST /testimonials`, `POST /careers/:id/apply` (multipart, `cv`), `POST /resources/:id/download`
- `GET /invoices/lookup?reference&email` → `Invoice` with `status: open | paid | void | expired`
- `POST /invoices/:id/actions/pay` `{ email, callbackUrl }` → `{ authorizationUrl }` (must be a Paystack URL; `409` if already paid)
- `GET /invoices/payment-status?reference&trxref` → `{ status: success | pending | failed, amountPaid, paidAt, receiptUrl, invoice }`; verify with Paystack server-side and reconcile via webhook

All form calls go through Server Actions in `src/lib/actions.ts`, so the browser never calls the API directly.

## Testing without a backend (development only)

With `ACCESSPHS_API_URL` empty, `npm run dev` simulates the backend. Test invoices:
`INV-TEST-OPEN`, `INV-TEST-PAID`, `INV-TEST-VOID`, `INV-TEST-EXPIRED`, `INV-TEST-DOWN` (service unavailable). Any other number shows "not found".

## Where things are

- `src/app/*`: pages, `sitemap.ts`, `robots.ts`, `opengraph-image.tsx`
- `src/lib/content.ts`: cached content reads with seed fallback (`src/content/seed/*.json`)
- `src/content/products.ts`: product copy, capabilities and FAQs (keep factual)
- `src/components/mockups/Screens.tsx`: product screen visuals
- `src/components/forms/*`: contact, chat, invoice payment, careers, testimonials, resources

## Photography and foliage

- People photos are stock images from Unsplash under the [Unsplash License](https://unsplash.com/license) (free commercial use; attribution not required):
  - Ato Aikins: hero doctor
  - Nappy: two clinicians with a tablet
  - Vitaly Gariev: doctor with glasses
  - Ocho Artex Media: nurse in teal scrubs
  - Bruno Rodrigues: clinician in blue scrubs
  - Beatriz Mendez: nurse in navy scrubs
  - Usman Yousaf: doctor in a white coat
  - National Cancer Institute: pharmacist at the shelf; pharmacist with a patient
  - BaljkanN4: support specialist with a headset
- The set is deliberately multiracial, at the client's request (Dec 2026). Alt text describes the role and the scene, never ethnicity, and these faces are never used for named people.
- They are registered in `src/content/photos.ts` and served from `images.unsplash.com` through `next/image` (allowed in `next.config.ts`). Replace them with Access PHS's own photos of partner facilities when available, then self-host them in `public/` and remove the remote pattern.
- Never put stock faces on named people (testimonials, leadership).
- The blurred tropical leaves are SVG drawn in code (`src/components/decor/Leaves.tsx`), tinted brand blue. They are decorative only (`aria-hidden`) and stop swaying under reduced motion.
