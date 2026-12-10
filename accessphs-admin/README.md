# Access PHS back office (`accessphs-admin`)

The staff app for the Access PHS website: leads, chat inbox, website content, hiring, billing, team and audit log. It is a Next.js 16 app that talks only to the Laravel API in `../accessphs-api`.

## Run it locally

1. Start the API (see `../accessphs-api/README.md`). The local dev admin comes from `DevAdminSeeder`, using `DEV_ADMIN_EMAIL` and `DEV_ADMIN_PASSWORD` in the API's `.env`.
2. Configure and start this app:

   ```bash
   cp .env.example .env.local
   npm install
   npm run dev
   ```

   It runs on http://localhost:3200. The API's `ADMIN_URL` must match this address, because invite and password-reset emails link here.
3. Sign in with the dev admin. In local development, emails (invites, invoices, resets) are written to `../accessphs-api/storage/logs/laravel.log`.

| Variable | Purpose |
| --- | --- |
| `ACCESSPHS_API_URL` | The API base, for example `http://127.0.0.1:8000/api`. Read on the server only. |
| `NEXT_PUBLIC_SITE_URL` | The public website, used for the "View on site" links. |

## Security model

- **Backend for frontend.** The browser never calls the API. The Sanctum token returned at sign-in is kept in the httpOnly, SameSite=Lax cookie `aphs_admin_session` (secure in production, 12 hours). Server components and server actions attach it to each request in `src/lib/api.ts`.
- **Expired or revoked sessions.** A 401 from the API (an expired token, or a suspended account whose tokens were deleted) redirects to `/auth/expired`, which clears the cookie and sends the user to sign in.
- **The API is the authority.** Roles and areas come from `GET /admin/auth/me`. The UI hides navigation and shows a "no access" page using `can(me, area)`, but every rule (roles, invoice state, last-admin protection) is enforced by the API.
- **File downloads.** CVs are streamed through `/applications/[id]/cv`, so the token stays on the server.
- **Headers.** `next.config.ts` sets `X-Robots-Tag: noindex`, a frame-deny policy, nosniff and a strict referrer policy. Server action bodies are limited to 55 MB, for resource uploads of up to 50 MB.

## How the code is organised

- `src/app/(auth)` holds sign-in, forgot password, accept invite and reset password.
- `src/app/(app)/<area>` holds one folder per area. Each has an `actions.ts` of server actions, which call `run()` from `src/lib/act.ts` to turn API errors into form state, plus its list, `new` and `[id]` pages.
- `src/components/ui`:
  - `Form` and `Field` show the API's 422 messages next to the matching input and keep what was typed.
  - `ActionButton` runs an action, optionally after a confirmation dialog with extra fields.
  - `Toolbar` and `Pagination` drive lists through URL parameters.
- Times are entered and shown in Lagos time. `lagosToUtc()` sends them to the API as UTC. The API also converts any offset it receives to UTC (the `StoresUtc` model trait).

## Checks

```bash
npx next typegen && npx tsc --noEmit
npm run lint
npm run build
```
