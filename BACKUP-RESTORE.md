# BACKUP-RESTORE.md — Database & Private Documents Backup and Restore Guide

## 1. Automated Daily Backups
The cron file `/etc/cron.d/sirajiyya-scheduler` runs `/var/www/sirajiyya-ac.lk/deploy/scripts/backup.sh` every night at **02:30 AM Sri Lanka Time**.
- **What is backed up**:
  1. Complete PostgreSQL 16 database (`db_YYYY-MM-DD_HHMMSS.dump`)
  2. All private uploaded NIC/Postal IDs, certificates, and library files (`private_storage_YYYY-MM-DD_HHMMSS.tar.gz`)
- **Where backups are stored**: `/var/backups/sirajiyya-ac.lk/` (permissions `0700`, readable only by `root`)
- **Retention**: Backups older than **14 days** are automatically rotated out.

## 2. How to Run a Manual Backup Anytime
```bash
sudo /var/www/sirajiyya-ac.lk/deploy/scripts/backup.sh
ls -lh /var/backups/sirajiyya-ac.lk/
```

## 3. How to Restore from a Backup (Tested Procedure)
1. List your available backups:
   ```bash
   sudo ls -lt /var/backups/sirajiyya-ac.lk/
   ```
2. Run the restore script with the database dump and private storage archive:
   ```bash
   sudo /var/www/sirajiyya-ac.lk/deploy/scripts/restore.sh \
     /var/backups/sirajiyya-ac.lk/db_2026-11-01_023000.dump \
     /var/backups/sirajiyya-ac.lk/private_storage_2026-11-01_023000.tar.gz
   ```
3. Run the health check to confirm the database and site are online:
   ```bash
   sudo /var/www/sirajiyya-ac.lk/deploy/scripts/health-check.sh
   ```
