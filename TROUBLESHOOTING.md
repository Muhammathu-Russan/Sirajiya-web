# TROUBLESHOOTING.md & API.md — Troubleshooting & Endpoint Reference

## Part 1: Troubleshooting Common Issues

### 1. Website does not open on `https://sirajiyya-ac.lk` on Oracle Cloud
- **Cause**: Oracle Cloud blocks ports `80` and `443` in two places by default: the VCN Security List and the Ubuntu image's `iptables`.
- **Fix**:
  1. Ensure ports `80` and `443` are open in the Oracle Cloud Console VCN Ingress Rules.
  2. Run:
     ```bash
     sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 80 -j ACCEPT
     sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 443 -j ACCEPT
     sudo systemctl reload nginx
     ```

### 2. Emails, SMS, or WhatsApp notifications show "Not configured"
- **Cause**: Credentials (`MAIL_HOST`, `SMS_GATEWAY_API_KEY`, or `WHATSAPP_CLOUD_API_TOKEN`) are empty in `.env` or Admin Settings.
- **Fix**: Enter your provider credentials in **Admin Portal -> 14. Website Settings** (or `.env`), then restart the queue worker:
  ```bash
  sudo supervisorctl restart sirajiyya-worker:*
  ```

### 3. File upload fails on the Admission Page
- **Cause**: File is larger than 5 MB or is not a valid PDF, JPG, or PNG file.
- **Fix**: Ask the applicant to upload a clear PDF, JPG, or PNG under 5 MB.

---

## Part 2: API Endpoints Reference (`API.md`)

| Method | Endpoint | Description & Security Policy |
| :--- | :--- | :--- |
| `GET` | `/api/state` | Returns public CMS settings, trilingual dictionary, programmes (`Hifl` & `Shareeah`), news, library books, and approved Masoora posts. |
| `POST` | `/api/admissions/apply` | Validates and records a new Admission Application (enforces Tamil declaration `"ஆம்"` and file MIME/magic-byte check). Returns `referenceNumber`. |
| `GET` | `/api/admissions/status/:ref` | Rate-limited lookup of an application's current workflow stage and interview schedule. |
| `POST` | `/api/admin/admissions/:id/status` | **RBAC (`Super Admin`, `Admin`, `Admission Officer`)**: Updates application status; when set to `Selected`, automatically creates a permanent Student record and prevents duplicates. |
| `GET` | `/api/admin/private-files/:docId` | **Signed & RBAC Protected**: Serves private applicant NIC/Postal ID or certificate metadata only to authorised staff. |
| `POST` | `/api/fees/lookup` | **Rate-limited (`10 req/min`)**: Looks up minimal student fee balance by Student ID, NIC, or Postal ID. |
| `POST` | `/api/fees/pay` | Records a verified Student Fee Payment (with idempotency key & advance-month support) and generates an Invoice. |
| `POST` | `/api/fees/santha` | Records an Old Student Contribution (`சந்தா`) of any amount and returns an official Invoice with `"Jazakallahu Khairan – May Allah reward you with goodness."` |
| `POST` | `/api/webhooks/stripe` | **HMAC-SHA256 Signed Webhook**: Verifies `Stripe-Signature` header using `STRIPE_WEBHOOK_SECRET`, enforces idempotency, and marks payment verified. |
