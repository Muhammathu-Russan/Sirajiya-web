#!/usr/bin/env bash
set -euo pipefail

echo "=== Sirajiyya Arabic College (sirajiyya-ac.lk) Health Check ==="
systemctl is-active --quiet nginx && echo "[OK] Nginx is running" || echo "[FAIL] Nginx is down"
systemctl is-active --quiet php8.3-fpm && echo "[OK] PHP 8.3-FPM is running" || echo "[FAIL] PHP-FPM is down"
systemctl is-active --quiet postgresql && echo "[OK] PostgreSQL 16 is running" || echo "[FAIL] PostgreSQL is down"
supervisorctl status sirajiyya-worker:* || true
df -h /
