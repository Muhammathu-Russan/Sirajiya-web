# API.md — Backend Endpoints & Webhook Specification (`sirajiyya-ac.lk`)

## 1. Public Endpoints

### `GET /api/state`
Returns public configuration, active translations (`en`, `ta`, `ar`), open/closed admission status, the two programmes (`Hifl` and `Shareeah`), published news, digital library catalog, and approved Masoora entries.

### `POST /api/admissions/apply`
Submits a new admission application.
- **Validation**:
  - Rejects if `intakeOpen === false`.
  - Auto-calculates `age` from `dob`.
  - Requires `tamilDeclaration === "ஆம்"`.
  - Validates uploaded NIC/Postal ID file type (`application/pdf`, `image/jpeg`, `image/png`), size (`<= 5MB`), and file header signature.
- **Response**: `{ referenceNumber: "SAC-ADM-2026-XXXX", application }`.

### `POST /api/fees/lookup`
Rate-limited lookup by `identifier` (`Student ID`, `NIC`, or `Postal ID`).
- Returns only minimum required fields: `studentId`, `fullName`, `programme`, `monthlyFeeLkr`, `outstandingBalanceLkr`, `advanceCreditLkr`, `paidThroughMonth`, `status`, and `paymentHistory`.

### `POST /api/fees/santha`
Records an Old Student Contribution (`சந்தா`) for any positive amount (`amountLkr`) with `idempotencyKey` and returns the generated `InvoiceRecord` containing `"Jazakallahu Khairan – May Allah reward you with goodness."`

---

## 2. Signed Webhook Endpoint (Stripe-Ready Architecture)

### `POST /api/webhooks/stripe`
- Verifies the `Stripe-Signature` HMAC-SHA256 signature against `STRIPE_WEBHOOK_SECRET` from `.env`.
- Never marks a payment verified from the frontend.
- Checks `idempotencyKey` and `txnId` to prevent duplicate credits.
- Automatically updates the student's `outstandingBalanceLkr`, `advanceCreditLkr`, and generates an official `InvoiceRecord`.

---

## 3. Authenticated Admin Endpoints (RBAC Protected)
- `POST /api/admin/admissions/:id/status` — Transitions application workflow (`New application` -> `Under review` -> `Interview scheduled` -> `Interviewed` -> `Selected` / `Not selected` / `Waitlisted`) and auto-creates a permanent student record when `Selected`.
- `POST /api/admin/fees/record` — Records manual cash / bank transfer student fee settlement with receipt & invoice generation.
- `GET /api/admin/private-files/:docId?token=...` — Permission-checked private document access for authorised staff (`Super Admin`, `Admin`, `Admission Officer`), logged in the Audit Log.
