# Access PHS

The rebuild of [accessphs.com](https://accessphs.com): the public website, its API and the staff back office.

| Folder | What it is | Stack | Local port |
| --- | --- | --- | --- |
| [`accessphs-web`](accessphs-web) | Public website | Next.js 16 | 3100 |
| [`accessphs-api`](accessphs-api) | API for the website and back office (content, leads, chat, hiring, invoices and Paystack, team, email marketing) | Laravel 13, PHP 8.3 | 8000 |
| [`accessphs-admin`](accessphs-admin) | Staff back office | Next.js 16 | 3200 |

Each folder has its own README with setup steps. Start the API first; both Next.js apps call it from their servers only.

`WEBSITE_OVERVIEW.md`, `BACKEND_OVERVIEW.md` and the `*ENDPOINTS.txt` files are research notes on the old systems, written before the rebuild.
