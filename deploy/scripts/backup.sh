#!/usr/bin/env bash
set -euo pipefail

BACKUP_ROOT="/var/backups/sirajiyya-ac.lk"
APP_DIR="/var/www/sirajiyya-ac.lk"
TIMESTAMP="$(date +%Y-%m-%d_%H%M%S)"
RETENTION_DAYS=14

mkdir -p "$BACKUP_ROOT"
chmod 700 "$BACKUP_ROOT"

sudo -u postgres pg_dump -Fc sirajiyya_db > "$BACKUP_ROOT/db_$TIMESTAMP.dump"
tar -czf "$BACKUP_ROOT/private_storage_$TIMESTAMP.tar.gz" -C "$APP_DIR/storage/app" private
find "$BACKUP_ROOT" -type f -mtime +$RETENTION_DAYS -delete

echo "Backup completed: $BACKUP_ROOT/db_$TIMESTAMP.dump"
