# Sprint 1 — Cloud Setup Notes

## Status: Complete

### Completed

- [x] **Supabase project** — `ptowydxccxsnlnbawsyy` (ap-south-1 Mumbai)
- [x] **Schema** — `99-full-schema.sql` executed (16 tables, RLS, triggers, indexes)
- [x] **Seed** — `99-seed-all.sql` executed (6 packs, 42 templates, sample tenant)
- [x] **Google OAuth** — 3 client IDs created (Web, Android, iOS)
  - Web Client ID: `<REDACTED — see Google Cloud Console>`
  - Android Client ID: `<REDACTED — see Google Cloud Console>`
  - iOS Client ID: `<REDACTED — see Google Cloud Console>`
  - Web Client ID + Secret added to Supabase → Auth → Providers → Google
  - Credential files stored in `backend/phase2/credentials/google-oauth/`
- [x] **Email Magic Link** — enabled in Supabase → Auth → Providers → Email
- [x] **Cloudinary** — account created
  - Cloud Name: `dqehxslde`
  - Upload Preset: `docevo_unsigned` (unsigned, base folder: `docevo`)
  - Folder structure: `docevo/{tenant_id}/logo/`, `avatars/`, `templates/`, `documents/`
  - Folders auto-created on first upload — no manual creation needed

### Skipped (Sprint 4)

- [ ] **Apple Sign-In** — needs Apple Developer account ($99/yr)
- [ ] **Razorpay** — test API key obtained, KYC skipped, webhook secret + plan IDs pending
  - Test API Key: `rzp_test_T0yahDHe2Yvx4z`

### Pending

- [x] **Deploy edge functions** — all 6 deployed to `ptowydxccxsnlnbawsyy`
- [x] **Sentry** — DSN: `https://c97e633df05c...@o4511557216698368.ingest.us.sentry.io/4511557495095296`
- [x] **PostHog** — Project ID: 468680, Region: US Cloud, API key added to .env

---

## Credentials Location

| File | Contains |
|---|---|
| `backend/phase2/edge-functions/.env` | All API keys and secrets |
| `backend/phase2/credentials/google-oauth/web-client.json` | Google Web OAuth |
| `backend/phase2/credentials/google-oauth/android-client.json` | Google Android OAuth |
| `backend/phase2/credentials/google-oauth/ios-client.plist` | Google iOS OAuth |

> Both `.env` and `credentials/` are in `.gitignore` — never committed.

---

## Cloudinary File Structure

```
docevo/                          ← base folder (set in upload preset)
├── {tenant_id}/
│   ├── logo/
│   │   └── business-logo.png    ← one per business
│   ├── avatars/
│   │   └── {user_id}.jpg        ← one per team member
│   ├── templates/
│   │   └── {template_id}.jpg    ← auto-generated preview
│   └── documents/
│       └── {doc_id}.jpg         ← document preview (Phase 3)
```

Upload URL pattern:
```
https://res.cloudinary.com/dqehxslde/image/upload/docevo/{tenant_id}/logo/business-logo.png
```

---

## Edge Functions

| Function | Auth | Deploy flag |
|---|---|---|
| `pull-changes` | JWT | default |
| `push-changes` | JWT | default |
| `claim-doc-number` | JWT | default |
| `generate-share-link` | JWT | default |
| `razorpay-webhook` | Webhook signature | `--no-verify-jwt` |
| `send-notification` | API key | `--no-verify-jwt` |

Deploy command: `cd backend/phase2/edge-functions && ./deploy.sh --ref ptowydxccxsnlnbawsyy`
