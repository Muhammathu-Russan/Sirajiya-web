# INSTALL.md — Local (Windows) & Ubuntu 24.04 Server Installation Guide

This guide explains in plain English how to install and run the **Sirajiyya Arabic College** system on a Windows computer for testing, or on an Ubuntu 24.04 server.

---

## Part 1: Windows Local Development Setup

### Step 1: Install Required Software
1. **Node.js (v20 or v22 LTS)**: Download and install from `https://nodejs.org`.
2. **Git**: Download from `https://git-scm.com`.
3. *(For full Laravel 11 + PostgreSQL stack)*: Install **Laravel Herd** (`https://herd.laravel.com/windows`) or **PHP 8.3 + Composer**, and **PostgreSQL 16** (`https://www.postgresql.org/download/windows/`).

### Step 2: Open Project & Install Dependencies
Open **PowerShell** or **Command Prompt** in the project folder:
```powershell
cp .env.example .env
npm install
```

### Step 3: Run the Application & Automated Tests
```powershell
# Run automated unit tests (Admission workflow, Tamil declaration, Student creation, Payments)
npx --yes tsx --test src/logic/collegeRules.test.ts

# Start development server on http://localhost:3000
npm run dev
```

---

## Part 2: Ubuntu 24.04 LTS Server Installation (Oracle Cloud VPS)

### Step 1: Check Server Architecture (ARM64 vs x86_64)
Run:
```bash
uname -m
```
- If it prints `aarch64`, your Oracle VM is **ARM64 (Ampere A1)**.
- If it prints `x86_64`, your Oracle VM is **x86_64 (AMD/Intel)**.
All included scripts in `deploy/scripts/` automatically work on **both** `aarch64` and `x86_64`.

### Step 2: Run the One-Time Server Setup Script
```bash
chmod +x deploy/scripts/*.sh
sudo ./deploy/scripts/setup-server.sh
```
This automatically sets up:
- A safe **2 GB swap file** (`/swapfile`) so small servers never run out of memory during builds.
- **Nginx**, **PHP 8.3-FPM**, **PostgreSQL 16**, **Supervisor**, **Certbot**, **UFW firewall**, and **Fail2ban**.
- **Oracle Cloud `iptables`** rules opening ports `80` (HTTP) and `443` (HTTPS).

### Step 3: Create the PostgreSQL 16 Database
Edit `deploy/postgres/setup-postgres.sql` to set a strong password, then run:
```bash
sudo -u postgres psql -f deploy/postgres/setup-postgres.sql
```
