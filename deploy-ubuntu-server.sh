#!/usr/bin/env bash
set -euo pipefail

# 0. Fix SSH key permissions immediately so git fetch/pull never fails
if [ -d "/home/ubuntu/.ssh" ]; then
  chown -R ubuntu:ubuntu /home/ubuntu/.ssh 2>/dev/null || true
  chmod 700 /home/ubuntu/.ssh 2>/dev/null || true
  chmod 600 /home/ubuntu/.ssh/id_* 2>/dev/null || true
  chmod 644 /home/ubuntu/.ssh/*.pub /home/ubuntu/.ssh/known_hosts 2>/dev/null || true
fi

OLD_SERVED_HTML=$(curl -skL http://127.0.0.1 -H "Host: sirajiyya-ac.lk" 2>/dev/null || true)
OLD_SERVED_JS=$(echo "$OLD_SERVED_HTML" | grep -oE 'index-[A-Za-z0-9_-]+\.js' | head -n 1 || true)
OLD_SERVED_CSS=$(echo "$OLD_SERVED_HTML" | grep -oE 'index-[A-Za-z0-9_-]+\.css' | head -n 1 || true)

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "=== [1/5] Configuring Shared Server Database Store (/var/lib/sirajiyya) ==="
mkdir -p /var/lib/sirajiyya
chmod 777 /var/lib/sirajiyya

for DB_TARGET in /var/lib/sirajiyya/portal_db.json /var/lib/sirajiyya/sirajiyya-db.json; do
  if [ ! -f "$DB_TARGET" ]; then
    echo '{"updatedAt":0}' > "$DB_TARGET"
  fi
  chmod 666 "$DB_TARGET"
done

# Migrate any existing non-empty database file into /var/lib/sirajiyya if current store is empty
for EXISTING_CANDIDATE in \
  "/home/ubuntu/college/storage/app/sirajiyya_kv_fallback.json" \
  "$SCRIPT_DIR/.data/sirajiyya-db.json" \
  "/var/lib/sirajiyya/portal_db.json" \
  "/var/lib/sirajiyya/sirajiyya-db.json"; do
  if [ -f "$EXISTING_CANDIDATE" ]; then
    CAND_SIZE=$(wc -c < "$EXISTING_CANDIDATE" 2>/dev/null || echo 0)
    PORTAL_SIZE=$(wc -c < /var/lib/sirajiyya/portal_db.json 2>/dev/null || echo 0)
    if [ "$CAND_SIZE" -gt 50 ] && [ "$PORTAL_SIZE" -lt 50 ]; then
      cp -f "$EXISTING_CANDIDATE" /var/lib/sirajiyya/portal_db.json
      cp -f "$EXISTING_CANDIDATE" /var/lib/sirajiyya/sirajiyya-db.json
      chmod 666 /var/lib/sirajiyya/portal_db.json /var/lib/sirajiyya/sirajiyya-db.json
    fi
  fi
done

echo "=== [2/5] Cleaning Old Build & Building Frontend Production Assets ==="
cd "$SCRIPT_DIR"
rm -rf dist
npm run build

NEW_JS_FILE=$(basename "$(ls dist/assets/index-*.js | head -n 1)")
NEW_CSS_FILE=$(basename "$(ls dist/assets/index-*.css | head -n 1)")
echo " -> Newly built JS : $NEW_JS_FILE"
echo " -> Newly built CSS: $NEW_CSS_FILE"

for LEGACY_JS in "$OLD_SERVED_JS" "index-DnYKkQbK.js" "index-CCOnnCdu.js" "index-tLvS6Ldz.js" "index-CvwWyR8F.js" "index-Bb1CTIC-.js" "index-D2jC7m0O.js"; do
  if [ -n "$LEGACY_JS" ] && [ "$LEGACY_JS" != "$NEW_JS_FILE" ]; then
    cp -f "dist/assets/$NEW_JS_FILE" "dist/assets/$LEGACY_JS"
  fi
done

if [ -n "$OLD_SERVED_CSS" ] && [ "$OLD_SERVED_CSS" != "$NEW_CSS_FILE" ]; then
  cp -f "dist/assets/$NEW_CSS_FILE" "dist/assets/$OLD_SERVED_CSS"
fi

chown -R "${SUDO_USER:-ubuntu}:${SUDO_USER:-ubuntu}" "$SCRIPT_DIR" 2>/dev/null || true

echo "=== [3/5] Syncing Built Frontend to All Active Web Roots ==="
mkdir -p /var/www/sirajiyya-ac.lk
NGINX_ROOTS=$(grep -RhE "^\s*root\s+" /etc/nginx/sites-enabled/ /etc/nginx/sites-available/ /etc/nginx/conf.d/ 2>/dev/null | awk '{print $2}' | tr -d ';' | sort -u || true)
EXISTING_HTML_DIRS=$(find /var/www /home/ubuntu /usr/share/nginx /srv /opt -maxdepth 5 -name "index.html" \
  -not -path "*/node_modules/*" \
  -not -path "$SCRIPT_DIR/*" \
  -exec dirname {} \; 2>/dev/null | sort -u || true)

ALL_TARGETS="/var/www/sirajiyya-ac.lk /var/www/sirajiyya-ac.lk/public /var/www/sirajiyya-ac.lk/dist /var/www/html /home/ubuntu/college/public $NGINX_ROOTS $EXISTING_HTML_DIRS"

SYNCED_LIST=""
for TARGET_DIR in $ALL_TARGETS; do
  if [ -n "$TARGET_DIR" ] && [ -d "$TARGET_DIR" ]; then
    case " $SYNCED_LIST " in
      *" $TARGET_DIR "*) continue ;;
    esac
    SYNCED_LIST="$SYNCED_LIST $TARGET_DIR"
    echo " -> Syncing fresh dist/* to $TARGET_DIR"
    mkdir -p "$TARGET_DIR/assets"
    cp -rf dist/* "$TARGET_DIR"/
    if [ "$TARGET_DIR" != "/home/ubuntu/college/public" ] && [ ! -f "$TARGET_DIR/../artisan" ]; then
      rm -f "$TARGET_DIR/index.php" "$TARGET_DIR/index.nginx-debian.html" "$TARGET_DIR/index.htm" 2>/dev/null || true
    fi
  fi
done

echo "=== [4/5] Starting Persistent Express API Server (Port 3000) & Configuring Clean Nginx Reverse Proxy ==="
NODE_BIN_DIR="$(dirname "$(command -v node || echo /usr/bin/node)")"
cat << EOF > /etc/systemd/system/sirajiyya-backend.service
[Unit]
Description=Sirajiyya Arabic College Backend API & Portal Server (Port 3000)
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory=$SCRIPT_DIR
Environment=NODE_ENV=production
Environment=PORT=3000
Environment=PATH=$SCRIPT_DIR/node_modules/.bin:$NODE_BIN_DIR:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
ExecStart=$SCRIPT_DIR/node_modules/.bin/tsx $SCRIPT_DIR/server.ts
Restart=always
RestartSec=2

[Install]
WantedBy=multi-user.target
EOF

fuser -k 3000/tcp 2>/dev/null || true
systemctl daemon-reload
systemctl enable sirajiyya-backend.service
systemctl restart sirajiyya-backend.service

for _i in 1 2 3 4 5 6 7 8; do
  if curl -s http://127.0.0.1:3000/api/health | grep -q '"ok":true'; then
    break
  fi
  sleep 1
done

echo "client_max_body_size 100M;" > /etc/nginx/conf.d/sirajiyya-uploads.conf

# Build a single clean, conflict-free Nginx configuration for sirajiyya-ac.lk that proxies /api to 127.0.0.1:3000
python3 - << 'PYEOF'
import glob, os, re, shutil

os.makedirs('/etc/nginx/backups', exist_ok=True)
ssl_cert = None
ssl_key = None

for path in glob.glob('/etc/nginx/sites-enabled/*') + glob.glob('/etc/nginx/sites-available/*') + glob.glob('/etc/nginx/conf.d/*.conf'):
    if os.path.isfile(path):
        try:
            with open(path, 'r', encoding='utf-8', errors='ignore') as f:
                txt = f.read()
            m_cert = re.search(r'^\s*ssl_certificate\s+([^;]+);', txt, re.M)
            m_key = re.search(r'^\s*ssl_certificate_key\s+([^;]+);', txt, re.M)
            if m_cert and m_key:
                c_path = m_cert.group(1).strip()
                k_path = m_key.group(1).strip()
                if os.path.exists(c_path) and os.path.exists(k_path):
                    ssl_cert = c_path
                    ssl_key = k_path
        except Exception:
            pass

# Also check standard Let's Encrypt location
if not ssl_cert and os.path.exists('/etc/letsencrypt/live/sirajiyya-ac.lk/fullchain.pem'):
    ssl_cert = '/etc/letsencrypt/live/sirajiyya-ac.lk/fullchain.pem'
    ssl_key = '/etc/letsencrypt/live/sirajiyya-ac.lk/privkey.pem'

# Back up and clear old conflicting site configs in sites-enabled
for path in glob.glob('/etc/nginx/sites-enabled/*'):
    base = os.path.basename(path)
    try:
        if os.path.isfile(path) or os.path.islink(path):
            if os.path.isfile(path) and not os.path.islink(path):
                shutil.copy2(path, f'/etc/nginx/backups/{base}.bak')
            os.remove(path)
    except Exception:
        pass

if ssl_cert and ssl_key:
    clean_conf = f"""server {{
    listen 80 default_server;
    listen [::]:80 default_server;
    server_name sirajiyya-ac.lk www.sirajiyya-ac.lk _;
    return 301 https://sirajiyya-ac.lk$request_uri;
}}

server {{
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name www.sirajiyya-ac.lk;
    ssl_certificate {ssl_cert};
    ssl_certificate_key {ssl_key};
    return 301 https://sirajiyya-ac.lk$request_uri;
}}

server {{
    listen 443 ssl http2 default_server;
    listen [::]:443 ssl http2 default_server;
    server_name sirajiyya-ac.lk _;

    ssl_certificate {ssl_cert};
    ssl_certificate_key {ssl_key};

    root /var/www/sirajiyya-ac.lk;
    index index.html;
    client_max_body_size 100M;

    gzip on;
    gzip_vary on;
    gzip_min_length 256;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript image/svg+xml application/manifest+json;

    location ^~ /api {{
        client_max_body_size 100M;
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        add_header Cache-Control "no-store, no-cache, must-revalidate, max-age=0" always;
    }}

    location = /favicon.ico {{
        try_files /favicon.ico =404;
        expires 7d;
        add_header Cache-Control "public, max-age=604800";
    }}

    location ~* ^/(favicon-[0-9]+x[0-9]+\\.png|logo-[0-9]+\\.png|apple-touch-icon\\.png|og-banner\\.png|site\\.webmanifest|robots\\.txt|sitemap\\.xml)$ {{
        try_files $uri =404;
        expires 1d;
        add_header Cache-Control "public, max-age=86400";
    }}

    location /assets/ {{
        try_files $uri =404;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }}

    location / {{
        try_files $uri @sirajiyya_seo_app;
    }}

    location @sirajiyya_seo_app {{
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        add_header Cache-Control "public, max-age=300, must-revalidate" always;
    }}
}}
"""
else:
    clean_conf = f"""server {{
    listen 80 default_server;
    listen [::]:80 default_server;
    server_name sirajiyya-ac.lk www.sirajiyya-ac.lk _;

    root /var/www/sirajiyya-ac.lk;
    index index.html;
    client_max_body_size 100M;

    gzip on;
    gzip_vary on;
    gzip_min_length 256;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript image/svg+xml application/manifest+json;

    location ^~ /api {{
        client_max_body_size 100M;
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        add_header Cache-Control "no-store, no-cache, must-revalidate, max-age=0" always;
    }}

    location = /favicon.ico {{
        try_files /favicon.ico =404;
        expires 7d;
        add_header Cache-Control "public, max-age=604800";
    }}

    location ~* ^/(favicon-[0-9]+x[0-9]+\\.png|logo-[0-9]+\\.png|apple-touch-icon\\.png|og-banner\\.png|site\\.webmanifest|robots\\.txt|sitemap\\.xml)$ {{
        try_files $uri =404;
        expires 1d;
        add_header Cache-Control "public, max-age=86400";
    }}

    location /assets/ {{
        try_files $uri =404;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }}

    location / {{
        try_files $uri @sirajiyya_seo_app;
    }}

    location @sirajiyya_seo_app {{
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        add_header Cache-Control "public, max-age=300, must-revalidate" always;
    }}
}}
"""

with open('/etc/nginx/sites-available/sirajiyya-ac.lk', 'w', encoding='utf-8') as f:
    f.write(clean_conf)

os.symlink('/etc/nginx/sites-available/sirajiyya-ac.lk', '/etc/nginx/sites-enabled/sirajiyya-ac.lk')
PYEOF

rm -rf /var/cache/nginx/* 2>/dev/null || true
nginx -t && (systemctl reload nginx || systemctl restart nginx)

echo "=== [5/5] Verifying Live Deployment, Google SEO Assets & Server Database Persistence ==="
EXPECTED_JS=$(grep -oE 'index-[A-Za-z0-9_-]+\.js' dist/index.html | head -n 1 || true)
LOCAL_SERVED_JS=$(curl -skL http://127.0.0.1:3000/ | grep -oE 'index-[A-Za-z0-9_-]+\.js' | head -n 1 || true)
ASSET_HTTP_CODE=$(curl -skL -o /dev/null -w "%{http_code}" "http://127.0.0.1:3000/assets/${LOCAL_SERVED_JS:-$EXPECTED_JS}" || true)
FAVICON_STATUS=$(curl -skL -o /dev/null -w "%{http_code} %{content_type}" "http://127.0.0.1:3000/favicon.ico" || true)
LOGO_STATUS=$(curl -skL -o /dev/null -w "%{http_code} %{content_type}" "http://127.0.0.1:3000/logo-512.png" || true)
SITEMAP_STATUS=$(curl -skL -o /dev/null -w "%{http_code}" "http://127.0.0.1:3000/sitemap.xml" || true)
ADMISSIONS_TITLE=$(curl -skL "http://127.0.0.1:3000/admissions" | grep -oE '<title>[^<]+</title>' | head -n 1 || true)
echo " -> Built JS Asset in dist/index.html : ${EXPECTED_JS:-unknown}"
echo " -> Backend Served JS Asset           : ${LOCAL_SERVED_JS:-unknown} (HTTP ${ASSET_HTTP_CODE})"
echo " -> Google Favicon (/favicon.ico)     : ${FAVICON_STATUS}"
echo " -> Official Square Logo (512px PNG)  : ${LOGO_STATUS}"
echo " -> XML Sitemap (/sitemap.xml)        : HTTP ${SITEMAP_STATUS}"
echo " -> Per-Route SEO Title (/admissions) : ${ADMISSIONS_TITLE}"

EXPRESS_HEALTH=$(curl -skL http://127.0.0.1:3000/api/health -H "Accept: application/json" || true)
echo " -> Direct Backend (Port 3000) Health : ${EXPRESS_HEALTH}"

echo "=== SIRAJIYYA ARABIC COLLEGE SERVER UPDATED SUCCESSFULLY! ==="
