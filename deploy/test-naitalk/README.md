# test.naitalk.com

The test copy of the rebuild. One domain serves all three apps (see `web/.htaccess`):

| Path | App |
|---|---|
| `/` and everything else | website, Next.js on 127.0.0.1:3131 (pm2 `aphs-web`) |
| `/admin` | back office, Next.js on 127.0.0.1:3231 (pm2 `aphs-admin`, built with `NEXT_PUBLIC_BASE_PATH=/admin`) |
| `/api/marketing`, `/api/admin`, `/api/webhooks` | Laravel API (`web/index.php`, app outside the web root) |
| `/storage` | public uploads |

Search engines are told not to index it (`X-Robots-Tag: noindex`).

## Server layout

- SSH: `naitalk2test@mail.naitalk.com` (ISPConfig site user `web80`)
- App: `/var/www/clients/client4/web80/private/accessphs` (a clone of this repo)
- Web root: `/var/www/clients/client4/web80/web` (only `index.php`, `.htaccess` and the `storage` symlink)
- Database: MySQL `c4test`
- Processes: pm2 runs the two Next.js apps, the queue worker and the scheduler. A `@reboot pm2 resurrect` crontab entry restarts them after a reboot.
- Secrets live only on the server: `accessphs-api/.env`, `accessphs-web/.env.production.local` and `accessphs-admin/.env.production.local` (all mode 600). `SITE_REVALIDATE_SECRET` must be the same in the API and the website.
- Email is `MAIL_MAILER=log` (written to `accessphs-api/storage/logs/laravel.log`, not sent). Set SMTP details in the API `.env` to send real email.
- The WordPress site that was here was backed up on 2026-12-10 to `private/backup-wordpress/` (database dump and web files) before it was removed.

## Redeploy

Push to `main`, then on the server:

```bash
bash /var/www/clients/client4/web80/private/accessphs/deploy/test-naitalk/deploy.sh
```

Logs: `pm2 logs`, and `accessphs-api/storage/logs/`.
