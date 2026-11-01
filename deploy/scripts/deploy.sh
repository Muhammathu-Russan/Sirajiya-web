#!/usr/bin/env bash
set -euo pipefail

APP_DIR="/var/www/sirajiyya-ac.lk"
cd "$APP_DIR"

echo "=== Deploying Sirajiyya Arabic College (sirajiyya-ac.lk) ==="
php artisan down --render="errors::503" --retry=15 || true

git pull origin main
composer install --no-dev --prefer-dist --optimize-autoloader --no-interaction
npm ci
npm run build

php artisan migrate --force
php artisan config:cache
php artisan route:cache
php artisan view:cache

chown -R www-data:www-data "$APP_DIR/storage" "$APP_DIR/bootstrap/cache"
chmod -R 770 "$APP_DIR/storage" "$APP_DIR/bootstrap/cache"

supervisorctl restart sirajiyya-worker:*
systemctl reload php8.3-fpm
systemctl reload nginx

php artisan up
echo "=== Deployment Finished Successfully ==="
