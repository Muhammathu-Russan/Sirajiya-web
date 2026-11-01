# Sirajiyya Arabic College — Official Website & Management System (`sirajiyya-ac.lk`)

Official multilingual (English, Tamil, Arabic RTL) institutional website, admission & interview workflow, student & fee management (`Hifl` & `Kitab` sections), Old Student Contribution (`சந்தா`), Digital Library, Masoora community platform, and role-based administration portal for **Sirajiyya Arabic College** (`MRCA/13/1/AC/135`), No. 494, Siraj Nagar, Thampalakamam, 31314, Trincomalee, Sri Lanka.

---

## Institutional Details
- **Name**: Sirajiyya Arabic College (`ஸிராஜிய்யா அரபுக் கல்லூரி` | `الكلية العربية السراجية`)
- **Registration**: `MRCA/13/1/AC/135`
- **Address**: No. 494, Siraj Nagar, Thampalakamam, 31314, Trincomalee, Sri Lanka
- **Phone**: `075 888 8127` | **WhatsApp**: `+94 75 888 8127` | **Email**: `sirajiyya2002@gmail.com`
- **Opening Hours**: Always open
- **Academic Programmes**:
  1. **Hifl (Hifz)** — Sacred Qur’an Memorisation
  2. **Kitab (Shareeah)** — Islamic Jurisprudence & Arabic Sciences

---

## Documentation Guides Included
- [`INSTALL.md`](./INSTALL.md) — Step-by-step installation for Windows local development and Ubuntu 24.04 server.
- [`DEPLOY.md`](./DEPLOY.md) — Production deployment on Oracle Cloud Ubuntu 24.04 VPS (ARM64 & x86_64) for `sirajiyya-ac.lk`.
- [`ADMIN-GUIDE.md`](./ADMIN-GUIDE.md) — Plain-English manual for opening admissions, scheduling interviews, recording fee/Santha payments, adding library books, editing website content, and managing staff.
- [`BACKUP-RESTORE.md`](./BACKUP-RESTORE.md) — Automated daily backups and tested restoration procedure.
- [`TROUBLESHOOTING.md`](./TROUBLESHOOTING.md) — Solutions to common server, SSL, database, and queue issues + Common Tasks Cheat Sheet.
- [`API.md`](./API.md) — Backend endpoints, signed private document routes, rate-limited fee lookup, and Stripe webhook verification specification.

---

## Common Tasks Cheat Sheet (Quick Reference)

```bash
# 1. Restart Website Services (PHP-FPM, Nginx & Queue Workers)
sudo systemctl reload php8.3-fpm nginx && sudo supervisorctl restart sirajiyya-worker:*

# 2. View Live Application & Worker Logs
tail -f /var/www/sirajiyya-ac.lk/storage/logs/laravel.log /var/www/sirajiyya-ac.lk/storage/logs/worker.log

# 3. Update Website After Code Change
sudo /var/www/sirajiyya-ac.lk/deploy/scripts/deploy.sh

# 4. Run Manual Database & Private Uploads Backup Now
sudo /var/www/sirajiyya-ac.lk/deploy/scripts/backup.sh

# 5. Restore from a Backup
sudo /var/www/sirajiyya-ac.lk/deploy/scripts/restore.sh /var/backups/sirajiyya-ac.lk/db_LATEST.dump /var/backups/sirajiyya-ac.lk/private_storage_LATEST.tar.gz

# 6. Run Automated Unit Tests
npx --yes tsx --test src/logic/collegeRules.test.ts
```
