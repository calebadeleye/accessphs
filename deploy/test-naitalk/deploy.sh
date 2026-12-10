#!/usr/bin/env bash
# Redeploy test.naitalk.com from GitHub. Run on the server as the site user:
#   bash ~/private/accessphs/deploy/test-naitalk/deploy.sh
# Secrets live only on the server: accessphs-api/.env, accessphs-web/.env.production.local,
# accessphs-admin/.env.production.local.
set -euo pipefail
ROOT=/var/www/clients/client4/web80
APP=$ROOT/private/accessphs

cd "$APP"
git pull --ff-only

echo '--- API'
cd "$APP/accessphs-api"
composer install --no-dev --optimize-autoloader --no-interaction --quiet
php artisan migrate --force
php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan queue:restart

# Web root: entry point, routing rules and the uploads symlink.
cp "$APP/deploy/test-naitalk/web/index.php" "$APP/deploy/test-naitalk/web/.htaccess" "$ROOT/web/"
ln -sfn "$APP/accessphs-api/storage/app/public" "$ROOT/web/storage"

# The website prerenders from the API while building, so the API goes first.
echo '--- Website'
cd "$APP/accessphs-web" && npm ci --no-audit --no-fund --loglevel=error && npm run build

echo '--- Back office'
cd "$APP/accessphs-admin" && npm ci --no-audit --no-fund --loglevel=error && npm run build

pm2 startOrReload "$APP/deploy/test-naitalk/ecosystem.config.cjs"
pm2 save
echo 'Deployed.'
