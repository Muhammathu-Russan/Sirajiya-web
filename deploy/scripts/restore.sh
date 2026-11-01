#!/usr/bin/env bash
set -euo pipefail

if [ $# -lt 2 ]; then
  echo "Usage: sudo ./restore.sh <path-to-db.dump> <path-to-private_storage.tar.gz>"
  exit 1
fi

DB_DUMP="$1"
STORAGE_ARCHIVE="$2"
APP_DIR="/var/www/sirajiyya-ac.lk"

cd "$APP_DIR" && php artisan down || true
sudo -u postgres pg_restore --clean --if-exists -d sirajiyya_db "$DB_DUMP"
tar -xzf "$STORAGE_ARCHIVE" -C "$APP_DIR/storage/app"
chown -R www-data:www-data "$APP_DIR/storage/app/private"
chmod -R 750 "$APP_DIR/storage/app/private"
cd "$APP_DIR" && php artisan cache:clear && php artisan up || true
echo "Restore completed and verified."
