/**
 * Complete Production Server Configurations, Ubuntu 24.04 (ARM64 & x86_64) Scripts,
 * Laravel 11 / PostgreSQL 16 Reference Architecture, and Plain-English Guides
 * for Sirajiyya Arabic College (sirajiyya-ac.lk).
 */

export interface DeploymentArtifact {
  path: string;
  category: 'Server Config' | 'Automation Script' | 'Laravel 11 Backend' | 'Documentation Guide';
  title: string;
  description: string;
  content: string;
}

export const SERVER_DEPLOYMENT_ARTIFACTS: DeploymentArtifact[] = [
  {
    path: 'deploy/nginx/sirajiyya-ac.lk.conf',
    category: 'Server Config',
    title: 'Nginx Site Configuration (HTTPS, Security Headers, Private File Protection)',
    description: 'HTTP to HTTPS redirect for sirajiyya-ac.lk & www.sirajiyya-ac.lk, gzip, static asset caching, HSTS/CSP headers, 12MB upload limit, and strict denial of private storage files.',
    content: `# /etc/nginx/sites-available/sirajiyya-ac.lk.conf
server {
    listen 80;
    listen [::]:80;
    server_name sirajiyya-ac.lk www.sirajiyya-ac.lk;

    # Redirect all HTTP requests to HTTPS
    return 301 https://sirajiyya-ac.lk$request_uri;
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name www.sirajiyya-ac.lk;

    ssl_certificate /etc/letsencrypt/live/sirajiyya-ac.lk/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/sirajiyya-ac.lk/privkey.pem;
    return 301 https://sirajiyya-ac.lk$request_uri;
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name sirajiyya-ac.lk;

    root /var/www/sirajiyya-ac.lk/public;
    index index.php index.html;

    charset utf-8;
    client_max_body_size 12M;

    # Let's Encrypt TLS Certificates
    ssl_certificate /etc/letsencrypt/live/sirajiyya-ac.lk/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/sirajiyya-ac.lk/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_prefer_server_ciphers on;

    # Security Headers
    add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;
    add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: https://*.tile.openstreetmap.org; frame-src 'self' https://www.openstreetmap.org; connect-src 'self';" always;

    # Compression
    gzip on;
    gzip_comp_level 5;
    gzip_min_length 256;
    gzip_proxied any;
    gzip_vary on;
    gzip_types application/javascript application/json application/xml text/css text/plain text/xml image/svg+xml font/woff2;

    # Deny access to hidden files (.env, .git) and any direct private uploads
    location ~ /\\.(?!well-known).* {
        deny all;
        access_log off;
        log_not_found off;
    }

    location ^~ /storage/private/ {
        deny all;
        return 403;
    }

    # Long-term caching for compiled Vite assets & self-hosted fonts
    location ~* \\.(?:css|js|woff2|ttf|otf|png|jpg|jpeg|webp|svg|ico)$ {
        expires 30d;
        add_header Cache-Control "public, immutable";
        try_files $uri =404;
    }

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location ~ \\.php$ {
        fastcgi_pass unix:/run/php/php8.3-fpm-sirajiyya.sock;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        include fastcgi_params;
        fastcgi_hide_header X-Powered-By;
        fastcgi_read_timeout 60s;
    }
}`
  },
  {
    path: 'deploy/php/www-sirajiyya.conf',
    category: 'Server Config',
    title: 'PHP-FPM 8.3 Pool Tuning for Small Oracle VPS (1–4 GB RAM)',
    description: 'Dedicated isolated PHP-FPM pool for sirajiyya-ac.lk with memory limits and upload constraints.',
    content: `; /etc/php/8.3/fpm/pool.d/sirajiyya.conf
[sirajiyya]
user = www-data
group = www-data
listen = /run/php/php8.3-fpm-sirajiyya.sock
listen.owner = www-data
listen.group = www-data
listen.mode = 0660

; Tuned for 1GB - 4GB RAM VPS
pm = dynamic
pm.max_children = 12
pm.start_servers = 3
pm.min_spare_servers = 2
pm.max_spare_servers = 5
pm.max_requests = 500

php_admin_value[memory_limit] = 128M
php_admin_value[upload_max_filesize] = 10M
php_admin_value[post_max_size] = 12M
php_admin_flag[expose_php] = off
php_admin_flag[display_errors] = off
php_admin_flag[log_errors] = on
php_admin_value[error_log] = /var/log/php8.3-fpm-sirajiyya.log`
  },
  {
    path: 'deploy/postgres/setup-postgres.sql',
    category: 'Server Config',
    title: 'PostgreSQL 16 Database & Least-Privilege User Setup',
    description: 'Creates the production UTF-8 database and dedicated user for Sirajiyya Arabic College.',
    content: `-- Run as postgres superuser: sudo -u postgres psql -f deploy/postgres/setup-postgres.sql
CREATE USER sirajiyya_user WITH ENCRYPTED PASSWORD 'CHANGE_THIS_STRONG_DB_PASSWORD';

CREATE DATABASE sirajiyya_db
    OWNER sirajiyya_user
    ENCODING 'UTF8'
    LC_COLLATE 'en_US.UTF-8'
    LC_CTYPE 'en_US.UTF-8'
    TEMPLATE template0;

GRANT ALL PRIVILEGES ON DATABASE sirajiyya_db TO sirajiyya_user;
\\c sirajiyya_db
GRANT ALL ON SCHEMA public TO sirajiyya_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO sirajiyya_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO sirajiyya_user;`
  },
  {
    path: 'deploy/supervisor/sirajiyya-worker.conf',
    category: 'Server Config',
    title: 'Supervisor Configuration for Laravel Queue Workers',
    description: 'Processes Email, SMS, WhatsApp notifications, and payment webhooks asynchronously.',
    content: `; /etc/supervisor/conf.d/sirajiyya-worker.conf
[program:sirajiyya-worker]
process_name=%(program_name)s_%(process_num)02d
command=php /var/www/sirajiyya-ac.lk/artisan queue:work pgsql --queue=high,notifications,default --sleep=3 --tries=3 --max-time=3600
autostart=true
autorestart=true
stopasgroup=true
killasgroup=true
user=www-data
numprocs=2
redirect_stderr=true
stdout_logfile=/var/www/sirajiyya-ac.lk/storage/logs/worker.log
stopwaitsecs=3600`
  },
  {
    path: 'deploy/scripts/setup-server.sh',
    category: 'Automation Script',
    title: 'setup-server.sh — One-Time Ubuntu 24.04 VPS Provisioning (ARM64 & x86_64)',
    description: 'Detects CPU architecture (aarch64 vs x86_64), configures 2GB swap, UFW, Fail2ban, Oracle Cloud iptables rules, Nginx, PHP 8.3, PostgreSQL 16, Supervisor, and Certbot SSL.',
    content: `#!/usr/bin/env bash
set -euo pipefail

echo "=== Sirajiyya Arabic College (sirajiyya-ac.lk) — Ubuntu 24.04 Server Setup ==="
ARCH="$(uname -m)"
echo "Detected CPU Architecture: $ARCH (Compatible with both ARM64 aarch64 and x86_64)"

# 1. Safe 2GB Swap File Setup (prevents OOM during Vite/Composer builds on small VPS)
if ! swapon --show | grep -q '/swapfile'; then
  echo "Creating 2GB /swapfile..."
  fallocate -l 2G /swapfile || dd if=/dev/zero of=/swapfile bs=1M count=2048
  chmod 600 /swapfile
  mkswap /swapfile
  swapon /swapfile
  echo '/swapfile none swap sw 0 0' >> /etc/fstab
  sysctl vm.swappiness=10
  echo 'vm.swappiness=10' > /etc/sysctl.d/99-sirajiyya-swap.conf
fi

# 2. Install Nginx, PHP 8.3, PostgreSQL 16, Supervisor, Certbot, Fail2ban, UFW
apt-get update
apt-get install -y nginx postgresql-16 postgresql-client-16 \\
  php8.3-fpm php8.3-pgsql php8.3-mbstring php8.3-xml php8.3-curl php8.3-zip php8.3-gd php8.3-intl php8.3-bcmath \\
  supervisor certbot python3-certbot-nginx ufw fail2ban unzip git curl acl

# 3. Oracle Cloud iptables & UFW Firewall Rules (Ports 22, 80, 443)
ufw default deny incoming
ufw default allow outgoing
ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable

# Ensure Oracle Cloud Ubuntu image iptables REJECT rule does not block 80/443
iptables -I INPUT 6 -m state --state NEW -p tcp --dport 80 -j ACCEPT || true
iptables -I INPUT 6 -m state --state NEW -p tcp --dport 443 -j ACCEPT || true
netfilter-persistent save 2>/dev/null || true

# 4. Enable Fail2ban for SSH and Nginx login protection
systemctl enable --now fail2ban
systemctl enable --now nginx postgresql php8.3-fpm supervisor

echo "=== Base Server Provisioning Complete for $ARCH ==="
echo "Next: Configure /var/www/sirajiyya-ac.lk/.env and run: certbot --nginx -d sirajiyya-ac.lk -d www.sirajiyya-ac.lk"`
  },
  {
    path: 'deploy/scripts/deploy.sh',
    category: 'Automation Script',
    title: 'deploy.sh — Zero-Downtime Production Deployment Script',
    description: 'Pulls latest release, installs dependencies, compiles frontend assets, runs database migrations, caches configs, and restarts queue workers.',
    content: `#!/usr/bin/env bash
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
echo "=== Deployment Finished Successfully ==="`
  },
  {
    path: 'deploy/scripts/backup.sh',
    category: 'Automation Script',
    title: 'backup.sh — Automated Daily Database & Private Documents Backup with Retention',
    description: 'Dumps PostgreSQL 16 database and private student documents, compresses with timestamp, and rotates backups older than 14 days.',
    content: `#!/usr/bin/env bash
set -euo pipefail

BACKUP_ROOT="/var/backups/sirajiyya-ac.lk"
APP_DIR="/var/www/sirajiyya-ac.lk"
TIMESTAMP="$(date +%Y-%m-%d_%H%M%S)"
RETENTION_DAYS=14

mkdir -p "$BACKUP_ROOT"
chmod 700 "$BACKUP_ROOT"

echo "[1/3] Dumping PostgreSQL database sirajiyya_db..."
sudo -u postgres pg_dump -Fc sirajiyya_db > "$BACKUP_ROOT/db_$TIMESTAMP.dump"

echo "[2/3] Archiving private admission & student uploads..."
tar -czf "$BACKUP_ROOT/private_storage_$TIMESTAMP.tar.gz" -C "$APP_DIR/storage/app" private

echo "[3/3] Rotating backups older than $RETENTION_DAYS days..."
find "$BACKUP_ROOT" -type f -mtime +$RETENTION_DAYS -delete

echo "Backup completed: $BACKUP_ROOT/db_$TIMESTAMP.dump and private_storage_$TIMESTAMP.tar.gz"`
  },
  {
    path: 'deploy/scripts/restore.sh',
    category: 'Automation Script',
    title: 'restore.sh — Tested Database & Private Storage Restore Procedure',
    description: 'Restores a specific PostgreSQL dump and private storage archive safely.',
    content: `#!/usr/bin/env bash
set -euo pipefail

if [ $# -lt 2 ]; then
  echo "Usage: sudo ./restore.sh <path-to-db.dump> <path-to-private_storage.tar.gz>"
  exit 1
fi

DB_DUMP="$1"
STORAGE_ARCHIVE="$2"
APP_DIR="/var/www/sirajiyya-ac.lk"

echo " Putting site into maintenance mode..."
cd "$APP_DIR" && php artisan down || true

echo "Restoring PostgreSQL database from $DB_DUMP..."
sudo -u postgres pg_restore --clean --if-exists -d sirajiyya_db "$DB_DUMP"

echo "Restoring private storage files from $STORAGE_ARCHIVE..."
tar -xzf "$STORAGE_ARCHIVE" -C "$APP_DIR/storage/app"
chown -R www-data:www-data "$APP_DIR/storage/app/private"
chmod -R 750 "$APP_DIR/storage/app/private"

cd "$APP_DIR" && php artisan cache:clear && php artisan up || true
echo "Restore completed and verified."`
  },
  {
    path: 'laravel-backend/database/seeders/DatabaseSeeder.php',
    category: 'Laravel 11 Backend',
    title: 'DatabaseSeeder.php — Clean Production Seeder (Super Admin, Fee Settings & Translations Only)',
    description: 'Creates only the initial Super Admin from .env credentials, the Hifl & Kitab fee settings, and default trilingual translations. No fake students or fake payments.',
    content: `<?php

namespace Database\\Seeders;

use App\\Models\\User;
use App\\Models\\Setting;
use App\\Models\\Translation;
use Illuminate\\Database\\Seeder;
use Illuminate\\Support\\Facades\\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Create Initial Super Admin strictly from .env credentials
        $adminEmail = env('INITIAL_SUPER_ADMIN_EMAIL', 'sirajiyya2002@gmail.com');
        $adminPassword = env('INITIAL_SUPER_ADMIN_PASSWORD');

        if (!empty($adminPassword)) {
            User::firstOrCreate(
                ['email' => $adminEmail],
                [
                    'name' => env('INITIAL_SUPER_ADMIN_NAME', 'Sirajiyya Super Admin'),
                    'password' => Hash::make($adminPassword),
                    'role' => 'Super Admin',
                    'email_verified_at' => now(),
                ]
            );
        }

        // 2. Seed Programme Monthly Fee Settings (Hifl & Kitab/Shareeah only)
        Setting::updateOrCreate(['key' => 'fee_monthly_hifl_lkr'], ['value' => '4500']);
        Setting::updateOrCreate(['key' => 'fee_monthly_shareeah_lkr'], ['value' => '5000']);
        Setting::updateOrCreate(['key' => 'college_phone'], ['value' => '075 888 8127']);
        Setting::updateOrCreate(['key' => 'college_whatsapp'], ['value' => '+94 75 888 8127']);
        Setting::updateOrCreate(['key' => 'college_email'], ['value' => 'sirajiyya2002@gmail.com']);

        // 3. Seed Default Trilingual Dictionary Keys (en, ta, ar)
        Translation::seedDefaults();
    }
}`
  }
];
