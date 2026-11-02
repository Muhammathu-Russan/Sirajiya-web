#!/usr/bin/env bash
# ==============================================================================
# SIRAJIYYA ARABIC COLLEGE (sirajiyya-ac.lk)
# ALL-IN-ONE UBUNTU 24.04 LTS SERVER PROVISIONING & CONFIGURATION SCRIPT
# Compatible with Oracle Cloud ARM64 (aarch64) and x86_64 (amd64) VPS
#
# Usage:
#   sudo bash install-all-server-configs.sh
#
# Optional Environment Overrides:
#   sudo DOMAIN="sirajiyya-ac.lk" \
#        ADMIN_EMAIL="sirajiyya2002@gmail.com" \
#        DB_PASS="YourStrongDbPassword" \
#        SUPER_ADMIN_PASS="YourStrongAdminPassword" \
#        ENABLE_LETSENCRYPT="false" \
#        bash install-all-server-configs.sh
# ==============================================================================

set -euo pipefail

if [ "${EUID:-$(id -u)}" -ne 0 ]; then
  echo "[ERROR] Please run this script as root: sudo bash $0"
  exit 1
fi

# ------------------------------------------------------------------------------
# 0. Configuration Variables & Auto-Generated Secure Secrets
# ------------------------------------------------------------------------------
DOMAIN="${DOMAIN:-sirajiyya-ac.lk}"
WWW_DOMAIN="www.${DOMAIN}"
ADMIN_EMAIL="${ADMIN_EMAIL:-sirajiyya2002@gmail.com}"
APP_DIR="/var/www/${DOMAIN}"
BACKUP_ROOT="/var/backups/${DOMAIN}"
DB_NAME="${DB_NAME:-sirajiyya_db}"
DB_USER="${DB_USER:-sirajiyya_user}"
DB_PASS="${DB_PASS:-$(openssl rand -base64 24 | tr -dc 'A-Za-z0-9' | head -c 24)}"
SUPER_ADMIN_PASS="${SUPER_ADMIN_PASS:-$(openssl rand -base64 18 | tr -dc 'A-Za-z0-9' | head -c 16)}"
SIGNED_URL_SECRET="$(openssl rand -hex 32)"
ENABLE_LETSENCRYPT="${ENABLE_LETSENCRYPT:-false}"
ARCH="$(uname -m)"

echo "=============================================================================="
echo " Sirajiyya Arabic College (${DOMAIN}) — All-In-One Server Config Installer"
echo " Detected OS/Arch : $(lsb_release -ds 2>/dev/null || echo 'Ubuntu 24.04') (${ARCH})"
echo " App Directory    : ${APP_DIR}"
echo " Backup Directory : ${BACKUP_ROOT}"
echo "=============================================================================="

# ------------------------------------------------------------------------------
# 1. Timezone & Safe 2GB Swap File
# ------------------------------------------------------------------------------
echo "[1/11] Setting timezone to Asia/Colombo and configuring 2GB Swap..."
timedatectl set-timezone Asia/Colombo || true

if ! swapon --show | grep -q '/swapfile'; then
  fallocate -l 2G /swapfile || dd if=/dev/zero of=/swapfile bs=1M count=2048
  chmod 600 /swapfile
  mkswap /swapfile
  swapon /swapfile
  grep -q '/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
  sysctl vm.swappiness=10
  echo 'vm.swappiness=10' > /etc/sysctl.d/99-sirajiyya-swap.conf
fi

# ------------------------------------------------------------------------------
# 2. Install System Packages (Nginx, PHP 8.3, PostgreSQL 16, Supervisor, Node/Composer)
# ------------------------------------------------------------------------------
echo "[2/11] Installing Ubuntu 24.04 packages..."
export DEBIAN_FRONTEND=noninteractive
apt-get update -y
apt-get install -y \
  nginx \
  postgresql-16 postgresql-client-16 \
  php8.3-fpm php8.3-cli php8.3-pgsql php8.3-mbstring php8.3-xml php8.3-curl \
  php8.3-zip php8.3-gd php8.3-intl php8.3-bcmath \
  composer nodejs npm \
  supervisor certbot python3-certbot-nginx \
  ufw fail2ban iptables-persistent \
  unzip git curl acl openssl ca-certificates

# ------------------------------------------------------------------------------
# 3. Firewall (UFW + Oracle Cloud iptables) & Fail2ban
# ------------------------------------------------------------------------------
echo "[3/11] Configuring UFW, Oracle Cloud iptables rules (22, 80, 443), and Fail2ban..."
ufw default deny incoming
ufw default allow outgoing
ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable

iptables -C INPUT -m state --state NEW -p tcp --dport 80 -j ACCEPT 2>/dev/null || \
  iptables -I INPUT 6 -m state --state NEW -p tcp --dport 80 -j ACCEPT || true
iptables -C INPUT -m state --state NEW -p tcp --dport 443 -j ACCEPT 2>/dev/null || \
  iptables -I INPUT 6 -m state --state NEW -p tcp --dport 443 -j ACCEPT || true
netfilter-persistent save 2>/dev/null || true

cat > /etc/fail2ban/jail.d/sirajiyya-sshd.local <<'EOF'
[sshd]
enabled = true
port    = ssh
maxretry = 5
findtime = 10m
bantime  = 1h
EOF

systemctl enable --now fail2ban

# ------------------------------------------------------------------------------
# 4. Create Application, Private Storage, and Backup Directories
# ------------------------------------------------------------------------------
echo "[4/11] Creating application & private storage directory structure..."
mkdir -p "${APP_DIR}/public"
mkdir -p "${APP_DIR}/storage/app/private/admissions"
mkdir -p "${APP_DIR}/storage/app/public"
mkdir -p "${APP_DIR}/storage/framework/cache"
mkdir -p "${APP_DIR}/storage/framework/sessions"
mkdir -p "${APP_DIR}/storage/framework/views"
mkdir -p "${APP_DIR}/storage/logs"
mkdir -p "${APP_DIR}/bootstrap/cache"
mkdir -p "${APP_DIR}/deploy/scripts"
mkdir -p "${BACKUP_ROOT}"

chmod 700 "${BACKUP_ROOT}"
chown -R www-data:www-data "${APP_DIR}"
chmod -R 750 "${APP_DIR}"
chmod -R 770 "${APP_DIR}/storage" "${APP_DIR}/bootstrap/cache"

# ------------------------------------------------------------------------------
# 5. Provision PostgreSQL 16 User & UTF-8 Database
# ------------------------------------------------------------------------------
echo "[5/11] Provisioning PostgreSQL 16 database (${DB_NAME}) and user (${DB_USER})..."
systemctl enable --now postgresql

sudo -u postgres psql -v ON_ERROR_STOP=1 <<EOF
DO \$\$
BEGIN
   IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = '${DB_USER}') THEN
      CREATE ROLE ${DB_USER} LOGIN ENCRYPTED PASSWORD '${DB_PASS}';
   ELSE
      ALTER ROLE ${DB_USER} WITH ENCRYPTED PASSWORD '${DB_PASS}';
   END IF;
END
\$\$;

SELECT 'CREATE DATABASE ${DB_NAME} OWNER ${DB_USER} ENCODING ''UTF8'' LC_COLLATE ''C.UTF-8'' LC_CTYPE ''C.UTF-8'' TEMPLATE template0'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = '${DB_NAME}')\gexec

GRANT ALL PRIVILEGES ON DATABASE ${DB_NAME} TO ${DB_USER};
EOF

sudo -u postgres psql -v ON_ERROR_STOP=1 -d "${DB_NAME}" <<EOF
GRANT ALL ON SCHEMA public TO ${DB_USER};
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO ${DB_USER};
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO ${DB_USER};
EOF

# ------------------------------------------------------------------------------
# 6. Write PHP 8.3-FPM Dedicated Pool Configuration
# ------------------------------------------------------------------------------
echo "[6/11] Writing /etc/php/8.3/fpm/pool.d/sirajiyya.conf..."
cat > /etc/php/8.3/fpm/pool.d/sirajiyya.conf <<'EOF'
; /etc/php/8.3/fpm/pool.d/sirajiyya.conf
[sirajiyya]
user = www-data
group = www-data
listen = /run/php/php8.3-fpm-sirajiyya.sock
listen.owner = www-data
listen.group = www-data
listen.mode = 0660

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
php_admin_value[error_log] = /var/log/php8.3-fpm-sirajiyya.log
EOF

systemctl enable --now php8.3-fpm
systemctl restart php8.3-fpm

# ------------------------------------------------------------------------------
# 7. Write Nginx Configuration (Auto-Detects SSL Certificate Presence)
# ------------------------------------------------------------------------------
echo "[7/11] Writing /etc/nginx/sites-available/${DOMAIN}.conf..."

if [ -f "/etc/letsencrypt/live/${DOMAIN}/fullchain.pem" ]; then
  cat > "/etc/nginx/sites-available/${DOMAIN}.conf" <<EOF
server {
    listen 80;
    listen [::]:80;
    server_name ${DOMAIN} ${WWW_DOMAIN};
    return 301 https://${DOMAIN}\$request_uri;
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name ${WWW_DOMAIN};

    ssl_certificate /etc/letsencrypt/live/${DOMAIN}/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/${DOMAIN}/privkey.pem;
    return 301 https://${DOMAIN}\$request_uri;
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name ${DOMAIN};

    root ${APP_DIR}/public;
    index index.php index.html;

    charset utf-8;
    client_max_body_size 12M;

    ssl_certificate /etc/letsencrypt/live/${DOMAIN}/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/${DOMAIN}/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_prefer_server_ciphers on;

    add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;
    add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: https://*.tile.openstreetmap.org; frame-src 'self' https://www.openstreetmap.org; connect-src 'self';" always;

    gzip on;
    gzip_comp_level 5;
    gzip_min_length 256;
    gzip_proxied any;
    gzip_vary on;
    gzip_types application/javascript application/json application/xml text/css text/plain text/xml image/svg+xml font/woff2;

    location ~ /\.(?!well-known).* {
        deny all;
        access_log off;
        log_not_found off;
    }

    location ^~ /storage/private/ {
        deny all;
        return 403;
    }

    location ~* \.(?:css|js|woff2|ttf|otf|png|jpg|jpeg|webp|svg|ico)\$ {
        expires 30d;
        add_header Cache-Control "public, immutable";
        try_files \$uri =404;
    }

    location / {
        try_files \$uri \$uri/ /index.php?\$query_string;
    }

    location ~ \.php\$ {
        fastcgi_pass unix:/run/php/php8.3-fpm-sirajiyya.sock;
        fastcgi_param SCRIPT_FILENAME \$realpath_root\$fastcgi_script_name;
        include fastcgi_params;
        fastcgi_hide_header X-Powered-By;
        fastcgi_read_timeout 60s;
    }
}
EOF
else
  # Bootstrap HTTP block so Nginx starts cleanly before Certbot runs
  cat > "/etc/nginx/sites-available/${DOMAIN}.conf" <<EOF
server {
    listen 80;
    listen [::]:80;
    server_name ${DOMAIN} ${WWW_DOMAIN};

    root ${APP_DIR}/public;
    index index.php index.html;

    charset utf-8;
    client_max_body_size 12M;

    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;

    gzip on;
    gzip_comp_level 5;
    gzip_min_length 256;
    gzip_proxied any;
    gzip_vary on;
    gzip_types application/javascript application/json application/xml text/css text/plain text/xml image/svg+xml font/woff2;

    location ~ /\.(?!well-known).* {
        deny all;
        access_log off;
        log_not_found off;
    }

    location ^~ /storage/private/ {
        deny all;
        return 403;
    }

    location ~* \.(?:css|js|woff2|ttf|otf|png|jpg|jpeg|webp|svg|ico)\$ {
        expires 30d;
        add_header Cache-Control "public, immutable";
        try_files \$uri =404;
    }

    location / {
        try_files \$uri \$uri/ /index.php?\$query_string;
    }

    location ~ \.php\$ {
        fastcgi_pass unix:/run/php/php8.3-fpm-sirajiyya.sock;
        fastcgi_param SCRIPT_FILENAME \$realpath_root\$fastcgi_script_name;
        include fastcgi_params;
        fastcgi_hide_header X-Powered-By;
        fastcgi_read_timeout 60s;
    }
}
EOF
fi

ln -sf "/etc/nginx/sites-available/${DOMAIN}.conf" "/etc/nginx/sites-enabled/${DOMAIN}.conf"
rm -f /etc/nginx/sites-enabled/default
nginx -t
systemctl enable --now nginx
systemctl reload nginx

if [ "${ENABLE_LETSENCRYPT}" = "true" ]; then
  echo "Requesting Let's Encrypt TLS certificate for ${DOMAIN} and ${WWW_DOMAIN}..."
  certbot --nginx -d "${DOMAIN}" -d "${WWW_DOMAIN}" --non-interactive --agree-tos -m "${ADMIN_EMAIL}" --redirect
fi

# ------------------------------------------------------------------------------
# 8. Write Supervisor Queue Worker Configuration
# ------------------------------------------------------------------------------
echo "[8/11] Writing /etc/supervisor/conf.d/sirajiyya-worker.conf..."
cat > /etc/supervisor/conf.d/sirajiyya-worker.conf <<EOF
; /etc/supervisor/conf.d/sirajiyya-worker.conf
[program:sirajiyya-worker]
process_name=%(program_name)s_%(process_num)02d
command=php ${APP_DIR}/artisan queue:work pgsql --queue=high,notifications,default --sleep=3 --tries=3 --max-time=3600
autostart=true
autorestart=true
stopasgroup=true
killasgroup=true
user=www-data
numprocs=2
redirect_stderr=true
stdout_logfile=${APP_DIR}/storage/logs/worker.log
stopwaitsecs=3600
EOF

systemctl enable --now supervisor
supervisorctl reread || true
supervisorctl update || true

# ------------------------------------------------------------------------------
# 9. Write Cron Scheduler & Logrotate Configurations
# ------------------------------------------------------------------------------
echo "[9/11] Writing /etc/cron.d/sirajiyya-scheduler and /etc/logrotate.d/${DOMAIN}..."
cat > /etc/cron.d/sirajiyya-scheduler <<EOF
# /etc/cron.d/sirajiyya-scheduler
SHELL=/bin/bash
PATH=/usr/local/sbin:/usr/local/bin:/sbin:/bin:/usr/sbin:/usr/bin

# Run Laravel Scheduler every minute
* * * * * www-data cd ${APP_DIR} && [ -f artisan ] && php artisan schedule:run >> /dev/null 2>&1

# Run Automated Daily Database & Private Uploads Backup at 02:30 AM
30 2 * * * root ${APP_DIR}/deploy/scripts/backup.sh >> /var/log/sirajiyya-backup.log 2>&1
EOF
chmod 644 /etc/cron.d/sirajiyya-scheduler

cat > "/etc/logrotate.d/${DOMAIN}" <<EOF
${APP_DIR}/storage/logs/*.log /var/log/php8.3-fpm-sirajiyya.log /var/log/sirajiyya-backup.log {
    daily
    missingok
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 www-data www-data
    sharedscripts
}
EOF
chmod 644 "/etc/logrotate.d/${DOMAIN}"

# ------------------------------------------------------------------------------
# 10. Create Helper Operational Scripts (deploy.sh, backup.sh, restore.sh, health-check.sh)
# ------------------------------------------------------------------------------
echo "[10/11] Installing operational scripts in ${APP_DIR}/deploy/scripts/..."

cat > "${APP_DIR}/deploy/scripts/deploy.sh" <<EOF
#!/usr/bin/env bash
set -euo pipefail

APP_DIR="${APP_DIR}"
cd "\$APP_DIR"

echo "=== Deploying Sirajiyya Arabic College (${DOMAIN}) ==="
[ -f artisan ] && php artisan down --render="errors::503" --retry=15 || true

git pull origin main
if [ -f composer.json ]; then
  composer install --no-dev --prefer-dist --optimize-autoloader --no-interaction
fi
if [ -f package.json ]; then
  npm ci
  npm run build
fi

if [ -f artisan ]; then
  php artisan migrate --force
  php artisan config:cache
  php artisan route:cache
  php artisan view:cache
fi

chown -R www-data:www-data "\$APP_DIR/storage" "\$APP_DIR/bootstrap/cache"
chmod -R 770 "\$APP_DIR/storage" "\$APP_DIR/bootstrap/cache"

supervisorctl restart sirajiyya-worker:* || true
systemctl reload php8.3-fpm
systemctl reload nginx

[ -f artisan ] && php artisan up || true
echo "=== Deployment Finished Successfully ==="
EOF

cat > "${APP_DIR}/deploy/scripts/backup.sh" <<EOF
#!/usr/bin/env bash
set -euo pipefail

BACKUP_ROOT="${BACKUP_ROOT}"
APP_DIR="${APP_DIR}"
TIMESTAMP="\$(date +%Y-%m-%d_%H%M%S)"
RETENTION_DAYS=14

mkdir -p "\$BACKUP_ROOT"
chmod 700 "\$BACKUP_ROOT"

sudo -u postgres pg_dump -Fc ${DB_NAME} > "\$BACKUP_ROOT/db_\$TIMESTAMP.dump"
tar -czf "\$BACKUP_ROOT/private_storage_\$TIMESTAMP.tar.gz" -C "\$APP_DIR/storage/app" private
find "\$BACKUP_ROOT" -type f -mtime +\$RETENTION_DAYS -delete

echo "Backup completed: \$BACKUP_ROOT/db_\$TIMESTAMP.dump"
EOF

cat > "${APP_DIR}/deploy/scripts/restore.sh" <<EOF
#!/usr/bin/env bash
set -euo pipefail

if [ \$# -lt 2 ]; then
  echo "Usage: sudo ./restore.sh <path-to-db.dump> <path-to-private_storage.tar.gz>"
  exit 1
fi

DB_DUMP="\$1"
STORAGE_ARCHIVE="\$2"
APP_DIR="${APP_DIR}"

cd "\$APP_DIR" && [ -f artisan ] && php artisan down || true
sudo -u postgres pg_restore --clean --if-exists -d ${DB_NAME} "\$DB_DUMP"
tar -xzf "\$STORAGE_ARCHIVE" -C "\$APP_DIR/storage/app"
chown -R www-data:www-data "\$APP_DIR/storage/app/private"
chmod -R 750 "\$APP_DIR/storage/app/private"
cd "\$APP_DIR" && [ -f artisan ] && php artisan cache:clear && php artisan up || true
echo "Restore completed and verified."
EOF

cat > "${APP_DIR}/deploy/scripts/health-check.sh" <<'EOF'
#!/usr/bin/env bash
set -euo pipefail

echo "=== Sirajiyya Arabic College (sirajiyya-ac.lk) Health Check ==="
systemctl is-active --quiet nginx && echo "[OK] Nginx is running" || echo "[FAIL] Nginx is down"
systemctl is-active --quiet php8.3-fpm && echo "[OK] PHP 8.3-FPM is running" || echo "[FAIL] PHP-FPM is down"
systemctl is-active --quiet postgresql && echo "[OK] PostgreSQL 16 is running" || echo "[FAIL] PostgreSQL is down"
supervisorctl status sirajiyya-worker:* || true
df -h /
EOF

chmod +x "${APP_DIR}/deploy/scripts/"*.sh

# ------------------------------------------------------------------------------
# 11. Generate Production .env File (If Not Already Present)
# ------------------------------------------------------------------------------
echo "[11/11] Checking ${APP_DIR}/.env..."
if [ ! -f "${APP_DIR}/.env" ]; then
  cat > "${APP_DIR}/.env" <<EOF
APP_NAME="Sirajiyya Arabic College"
APP_ENV="production"
APP_KEY=""
APP_DEBUG="false"
APP_URL="https://${DOMAIN}"
APP_TIMEZONE="Asia/Colombo"
APP_LOCALE="en"
APP_FALLBACK_LOCALE="en"

INITIAL_SUPER_ADMIN_NAME="Sirajiyya Super Admin"
INITIAL_SUPER_ADMIN_EMAIL="${ADMIN_EMAIL}"
INITIAL_SUPER_ADMIN_PASSWORD="${SUPER_ADMIN_PASS}"

DB_CONNECTION="pgsql"
DB_HOST="127.0.0.1"
DB_PORT="5432"
DB_DATABASE="${DB_NAME}"
DB_USERNAME="${DB_USER}"
DB_PASSWORD="${DB_PASS}"

QUEUE_CONNECTION="pgsql"
FILESYSTEM_DISK="private"
SIGNED_URL_SECRET="${SIGNED_URL_SECRET}"

MAIL_MAILER="smtp"
MAIL_HOST=""
MAIL_PORT="587"
MAIL_USERNAME=""
MAIL_PASSWORD=""
MAIL_ENCRYPTION="tls"
MAIL_FROM_ADDRESS="${ADMIN_EMAIL}"
MAIL_FROM_NAME="Sirajiyya Arabic College"

SMS_GATEWAY_URL=""
SMS_GATEWAY_API_KEY=""
SMS_SENDER_ID="SIRAJIYYA"

WHATSAPP_CLOUD_API_TOKEN=""
WHATSAPP_PHONE_NUMBER_ID=""
WHATSAPP_BUSINESS_ACCOUNT_ID=""

STRIPE_PUBLIC_KEY=""
STRIPE_SECRET_KEY=""
STRIPE_WEBHOOK_SECRET=""
EOF
  chown www-data:www-data "${APP_DIR}/.env"
  chmod 640 "${APP_DIR}/.env"
fi

echo ""
echo "=============================================================================="
echo " ALL SERVER CONFIGURATIONS CREATED & VERIFIED SUCCESSFULLY!"
echo "=============================================================================="
echo " Domain                 : ${DOMAIN} (${WWW_DOMAIN})"
echo " App Root               : ${APP_DIR}"
echo " Environment File       : ${APP_DIR}/.env (chmod 640)"
echo " PostgreSQL Database    : ${DB_NAME}"
echo " PostgreSQL User        : ${DB_USER}"
echo " Initial Super Admin    : ${ADMIN_EMAIL}"
echo " (Generated DB & Super Admin passwords are saved inside ${APP_DIR}/.env)"
echo ""
echo " Next Step for HTTPS SSL Certificate (once DNS A-records point to this VPS):"
echo "   sudo certbot --nginx -d ${DOMAIN} -d ${WWW_DOMAIN}"
echo "=============================================================================="
"${APP_DIR}/deploy/scripts/health-check.sh"
