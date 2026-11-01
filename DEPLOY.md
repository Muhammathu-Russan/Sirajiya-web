# DEPLOY.md — Step-by-Step Production Deployment Guide (`sirajiyya-ac.lk`)

Follow these exact commands to deploy `sirajiyya-ac.lk` on a fresh Ubuntu 24.04 Oracle Cloud VPS.

---

## 1. Oracle Cloud VCN Security List (Important!)
In your **Oracle Cloud Console**:
1. Go to **Networking -> Virtual Cloud Networks -> Your VCN -> Subnets -> Public Subnet -> Default Security List**.
2. Add **Ingress Rules** for:
   - Source `0.0.0.0/0`, Protocol `TCP`, Destination Port `80` (HTTP)
   - Source `0.0.0.0/0`, Protocol `TCP`, Destination Port `443` (HTTPS)

---

## 2. Point Your Domain (`sirajiyya-ac.lk`)
In your domain DNS panel (`.lk` registry / Cloudflare):
- Create an **A Record** for `@` (`sirajiyya-ac.lk`) pointing to your Oracle VPS Public IP.
- Create an **A Record** for `www` (`www.sirajiyya-ac.lk`) pointing to your Oracle VPS Public IP.

---

## 3. Clone & Configure the Application
```bash
sudo mkdir -p /var/www/sirajiyya-ac.lk
sudo chown -R $USER:www-data /var/www/sirajiyya-ac.lk
git clone <YOUR_PRIVATE_REPO_URL> /var/www/sirajiyya-ac.lk
cd /var/www/sirajiyya-ac.lk
cp .env.example .env
nano .env
```
Fill in `INITIAL_SUPER_ADMIN_PASSWORD` and `DB_PASSWORD` in `.env`.

---

## 4. Install Nginx, PHP-FPM, Supervisor & Cron Configs
```bash
# Copy PHP-FPM pool config
sudo cp deploy/php/www-sirajiyya.conf /etc/php/8.3/fpm/pool.d/sirajiyya.conf
sudo systemctl restart php8.3-fpm

# Copy Nginx config
sudo cp deploy/nginx/sirajiyya-ac.lk.conf /etc/nginx/sites-available/sirajiyya-ac.lk.conf
sudo ln -sf /etc/nginx/sites-available/sirajiyya-ac.lk.conf /etc/nginx/sites-enabled/

# Obtain Let's Encrypt SSL Certificate
sudo certbot --nginx -d sirajiyya-ac.lk -d www.sirajiyya-ac.lk --non-interactive --agree-tos -m sirajiyya2002@gmail.com

# Verify SSL Auto-Renewal
sudo certbot renew --dry-run

# Enable Supervisor Queue Worker
sudo cp deploy/supervisor/sirajiyya-worker.conf /etc/supervisor/conf.d/sirajiyya-worker.conf
sudo supervisorctl reread
sudo supervisorctl update
sudo supervisorctl start sirajiyya-worker:*

# Install Cron Scheduler & Daily 02:30 AM Backup
sudo cp deploy/cron/sirajiyya-scheduler /etc/cron.d/sirajiyya-scheduler
sudo chmod 644 /etc/cron.d/sirajiyya-scheduler

# Install Logrotate Config
sudo cp deploy/logrotate/sirajiyya-ac.lk /etc/logrotate.d/sirajiyya-ac.lk
```

---

## 5. Run Deployment & Health Check
```bash
sudo ./deploy/scripts/deploy.sh
sudo ./deploy/scripts/health-check.sh
```
