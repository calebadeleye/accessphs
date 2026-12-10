// pm2 processes for test.naitalk.com. Start or reload with:
//   pm2 startOrReload deploy/test-naitalk/ecosystem.config.cjs && pm2 save
const app = '/var/www/clients/client4/web80/private/accessphs'

module.exports = {
  apps: [
    {
      name: 'aphs-web',
      cwd: `${app}/accessphs-web`,
      script: 'node_modules/next/dist/bin/next',
      args: 'start -H 127.0.0.1 -p 3131',
      env: { NODE_ENV: 'production' },
      max_memory_restart: '600M'
    },
    {
      name: 'aphs-admin',
      cwd: `${app}/accessphs-admin`,
      script: 'node_modules/next/dist/bin/next',
      args: 'start -H 127.0.0.1 -p 3231',
      env: { NODE_ENV: 'production' },
      max_memory_restart: '500M'
    },
    {
      // Sends queued email (notifications and campaigns).
      name: 'aphs-queue',
      cwd: `${app}/accessphs-api`,
      script: 'artisan',
      interpreter: 'php',
      args: 'queue:work --sleep=3 --tries=3 --max-time=3600',
      max_memory_restart: '256M'
    },
    {
      // Runs scheduled campaigns, token pruning and the rest of routes/console.php every minute.
      name: 'aphs-scheduler',
      cwd: `${app}/accessphs-api`,
      script: 'artisan',
      interpreter: 'php',
      args: 'schedule:work'
    }
  ]
}
