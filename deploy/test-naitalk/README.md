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
- Email goes through the server's own Postfix (`MAIL_HOST=127.0.0.1`, port 25, no login: local programs may relay). It is sent from `noreply@naitalk.com`, which this server is allowed to send for (SPF and DKIM). An accessphs.com sender would fail those checks until accessphs.com's DNS authorises this server.
- Staff alerts (all `INBOX_*` settings) go to `info@naitalk.com`, so testing never emails the real accessphs.com team.
- The WordPress site that was here was backed up on 2026-12-10 to `private/backup-wordpress/` (database dump and web files) before it was removed.

## Redeploy

Push to `main`, then on the server:

```bash
bash /var/www/clients/client4/web80/private/accessphs/deploy/test-naitalk/deploy.sh
```

Logs: `pm2 logs`, and `accessphs-api/storage/logs/`.
