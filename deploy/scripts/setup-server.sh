#!/usr/bin/env bash
set -euo pipefail

echo "=== Sirajiyya Arabic College (sirajiyya-ac.lk) — Ubuntu 24.04 Server Setup ==="
ARCH="$(uname -m)"
echo "Detected CPU Architecture: $ARCH (Compatible with both ARM64 aarch64 and x86_64)"

# 1. Safe 2GB Swap File Setup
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
apt-get install -y nginx postgresql-16 postgresql-client-16 \
  php8.3-fpm php8.3-pgsql php8.3-mbstring php8.3-xml php8.3-curl php8.3-zip php8.3-gd php8.3-intl php8.3-bcmath \
  supervisor certbot python3-certbot-nginx ufw fail2ban unzip git curl acl

# 3. Oracle Cloud iptables & UFW Firewall Rules (Ports 22, 80, 443)
ufw default deny incoming
ufw default allow outgoing
ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable

iptables -I INPUT 6 -m state --state NEW -p tcp --dport 80 -j ACCEPT || true
iptables -I INPUT 6 -m state --state NEW -p tcp --dport 443 -j ACCEPT || true
netfilter-persistent save 2>/dev/null || true

# 4. Enable Services
systemctl enable --now fail2ban
systemctl enable --now nginx postgresql php8.3-fpm supervisor

echo "=== Base Server Provisioning Complete for $ARCH ==="
