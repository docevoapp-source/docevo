# Docevo App Download Page — Plan

## What We're Building

A public-facing **app download landing page** hosted on Vercel.
URL: `https://docevo.app` (or `https://docevo-app.vercel.app`)

When `devo ship` runs, it automatically:
1. Builds the APK
2. Uploads to Google Drive
3. Inserts a record into `app_builds` table in Supabase

This page reads from that table and **always shows the latest build** with the real download link — no manual updates needed.

---

## Pages / Routes

```
/                   → App landing page (hero + features + download buttons)
/download           → Download page (picks latest build, shows platform cards)
/download/android   → Direct Android download (reads latest from Supabase → GDrive link)
/download/ios       → iOS placeholder (coming soon)
/[token]            → KEEP — Document share viewer (existing feature)
/api/pdf/[token]    → KEEP — PDF generation endpoint (existing)
/api/latest-build   → NEW — JSON API: returns latest build info from Supabase
```

---

## New Directory Structure

```
share-renderer/
├── app/
│   ├── layout.tsx                  # Root layout (fonts, meta, OG tags)
│   ├── page.tsx                    # Landing page (hero, features, download CTA)
│   ├── download/
│   │   ├── page.tsx                # Download hub (Android + iOS cards)
│   │   └── android/
│   │       └── page.tsx            # Android-specific download + changelog
│   ├── [token]/
│   │   └── page.tsx                # Document share viewer (KEEP AS-IS)
│   └── api/
│       ├── pdf/[token]/route.ts    # PDF generation (KEEP AS-IS)
│       └── latest-build/route.ts  # NEW: returns latest app_builds record
│
├── components/
│   ├── download/
│   │   ├── DownloadHero.tsx        # Big headline + platform buttons
│   │   ├── PlatformCard.tsx        # Android / iOS card with download CTA
│   │   ├── BuildInfo.tsx           # Version badge, size, date, changelog
│   │   ├── ChangelogAccordion.tsx  # Expandable changelog section
│   │   └── QRCode.tsx              # QR code pointing to download URL
│   ├── landing/
│   │   ├── HeroSection.tsx         # App hero with mockup screenshot
│   │   ├── FeaturesGrid.tsx        # 6 feature cards
│   │   ├── HowItWorks.tsx          # 3-step flow
│   │   └── FooterCTA.tsx           # Final download CTA
│   └── shared/
│       ├── Navbar.tsx              # Logo + nav links
│       └── Footer.tsx              # Links + copyright
│
├── lib/
│   ├── supabase.ts                 # KEEP — service client
│   ├── builds.ts                  # NEW — fetch latest/all builds from app_builds
│   ├── renderer.ts                 # KEEP — PDF renderer
│   ├── share.ts                    # KEEP — share link logic
│   ├── presets.ts                  # KEEP — theme presets
│   └── types.ts                    # KEEP + add AppBuild type
│
├── docs/
│   ├── PLAN.md                     # This file
│   └── DESIGN-PROMPT.md            # Stitch/Claude design prompt
│
├── public/
│   ├── docevo-logo.svg             # KEEP
│   ├── favicon.png                 # KEEP
│   ├── logo.png                    # KEEP
│   ├── mockup-android.png          # App screenshot for hero (add later)
│   └── og-image.png                # Open Graph image for social sharing
│
├── .env.example                    # KEEP
└── package.json                    # Add: tailwindcss, next-themes, qrcode.react
```

---

## Data Flow

```
devo ship
  └─► Gradle build
  └─► Upload APK → Google Drive → get download_url
  └─► INSERT INTO app_builds (version, download_url, changelog, ...)
                                        │
                                        ▼
                         share-renderer/app/api/latest-build
                                        │
                                        ▼
                    /download page reads latest build on server
                                        │
                          ┌─────────────┴─────────────┐
                          │                           │
                   Android card                   iOS card
                   version + size              "Coming Soon"
                   changelog                   notify me
                   GDrive link                 (email input)
                   QR code
```

---

## Supabase Table Used: `app_builds`

```sql
-- Created by devo ship automatically
id            uuid
version       text          -- "0.3.1"
version_code  integer       -- 4
platform      text          -- "android" | "ios"
build_type    text          -- "release"
file_name     text          -- "docevo-0.3.1-release.apk"
file_size     bigint        -- bytes
download_url  text          -- Google Drive / S3 shareable link
gdrive_file_id text
commit_sha    text
branch        text
changelog     text          -- markdown string
built_by      text          -- "devo-cli"
built_at      timestamptz
created_at    timestamptz
```

Query for latest build:
```sql
SELECT * FROM app_builds
WHERE platform = 'android' AND build_type = 'release'
ORDER BY created_at DESC
LIMIT 1;
```

---

## Content: Landing Page Sections

### Hero
- **Headline:** "Create professional documents in minutes"
- **Subheadline:** "Quotes, invoices, contracts — all from your phone. Built for Indian service businesses."
- **CTA buttons:** [Download for Android] [iOS — Coming Soon]
- **Visual:** Phone mockup showing the app

### Features (6 cards)
1. **Professional Templates** — Photography, catering, events, decoration, makeup, DJ
2. **Quick Document Creation** — Fill in client details, generate in seconds
3. **Custom Branding** — Your logo, colors, and business name on every doc
4. **Offline First** — Works without internet, syncs when connected
5. **PDF Export & Share** — WhatsApp, email, or download instantly
6. **Smart Numbering** — Auto-numbered invoices (INV-2026-001)

### How It Works (3 steps)
1. Choose a template → 2. Fill in details → 3. Share with client

### Download Section
- Android: version badge + size + changelog + GDrive link + QR code
- iOS: "Coming Soon" card + notify me email form

### Footer
- Logo + tagline
- Links: Privacy Policy, Terms, Contact
- "Made in India 🇮🇳 for service businesses"

---

## Design Tokens (from Docevo brand)

```
Background:       #F8F9FB
Surface:          #FFFFFF
Primary:          #003FD7
Primary-light:    #2F5AF3
Ink:              #191C1E
Ink-2:            #434655
Ink-subtle:       #64748B
Border:           #E2E8F0
Success:          #22C55E
Font:             Plus Jakarta Sans (Google Fonts)
Card radius:      14px
Button radius:    12px
```

---

## SEO & Meta

- Title: `Docevo — Professional Document App for Service Businesses`
- Description: `Create invoices, quotes & contracts from your phone. Free download for Android.`
- OG image: 1200×630 branded card
- Twitter card: summary_large_image
- Canonical: https://docevo.app/download

---

## Tech Stack

| Package | Purpose |
|---|---|
| Next.js 15 (App Router) | Already installed |
| Tailwind CSS | Styling (add) |
| `qrcode.react` | QR code for APK download link |
| `@supabase/supabase-js` | Already installed |
| `next/font` | Plus Jakarta Sans |
| `lucide-react` | Icons |

---

## Implementation Phases

### Phase 1 — Download Page (do first, ~2 hours)
- [ ] `lib/builds.ts` — Supabase query for latest build
- [ ] `/api/latest-build` route
- [ ] `/download` page with Android + iOS cards
- [ ] `BuildInfo` component (version, size, changelog)
- [ ] QR code component

### Phase 2 — Landing Page (~3 hours)
- [ ] `/` route — hero, features, how it works, footer CTA
- [ ] Navbar + Footer components
- [ ] Phone mockup section (placeholder PNG)
- [ ] OG image + meta tags

### Phase 3 — Polish (~1 hour)
- [ ] iOS notify-me email form (store in Supabase `waitlist` table)
- [ ] Download counter (increment on click)
- [ ] Vercel deployment + custom domain

---

## Environment Variables Needed

```env
# Existing (already in .env.local)
SUPABASE_URL=https://ptowydxccxsnlnbawsyy.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<service_role_key>

# Public (safe to expose — anon key only)
NEXT_PUBLIC_SUPABASE_URL=https://ptowydxccxsnlnbawsyy.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon_key>
```
