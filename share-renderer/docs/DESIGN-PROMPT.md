# Docevo App Download Page — Design Prompts

Use these prompts in **Claude.ai → Stitch** or any AI design tool.
Each prompt is self-contained — paste as-is.

---

## PROMPT 1: Landing Page (Home `/`)

```
Design a modern mobile app landing page for "Docevo" — a document generation app for Indian service businesses (photographers, caterers, event decorators, makeup artists, DJs).

BRAND:
- App name: Docevo
- Tagline: "Professional documents in minutes"
- Colors: Background #F8F9FB, Primary #003FD7, Primary-light #2F5AF3, White #FFFFFF, Ink #191C1E, Subtle text #64748B, Border #E2E8F0
- Font: Plus Jakarta Sans
- Feel: Clean, professional, trustworthy. Not startup-flashy. Feels like a serious tool for real business owners.

PAGE SECTIONS (top to bottom):

1. NAVBAR
   - Left: Docevo logo (blue circle icon) + wordmark "Docevo" in #003FD7
   - Right: "Download App" button (primary blue, rounded, 44px height)
   - Sticky, white background, subtle bottom border

2. HERO SECTION
   - Left side (60%):
     - Eyebrow tag: "Free for Android" (small pill, blue tinted bg)
     - H1: "Create professional documents in minutes"
     - Subtext: "Invoices, quotes, and contracts — right from your phone. Built for photographers, caterers, and service businesses across India."
     - Two CTA buttons side by side:
       - Primary: "Download for Android" (blue, icon: Android robot)
       - Secondary: "iOS — Coming Soon" (outlined, grey text, disabled look)
     - Small trust text below: "Free download · No account needed to start · Works offline"
   - Right side (40%):
     - Phone mockup (tall phone frame, portrait) showing a document preview inside — a professional invoice/quote with Docevo branding
     - Subtle shadow under phone
     - Background: very light blue gradient blob behind the phone

3. SOCIAL PROOF BAR
   - Full-width light grey strip
   - Three stats in a row: "500+ businesses" · "10,000+ documents created" · "Works offline"
   - Each with a small icon

4. FEATURES GRID (6 cards, 3x2 on desktop, 2x3 on mobile)
   - Section title: "Everything you need to run your business"
   - Cards (white, rounded-14, subtle border, hover shadow):
     1. 📄 Professional Templates — Photography, catering, events & more
     2. ⚡ Quick Creation — Fill in client details, generate in seconds
     3. 🎨 Custom Branding — Your logo and colors on every document
     4. 📱 Offline First — Works without internet, syncs when connected
     5. 📤 PDF Export & Share — WhatsApp, email, or download instantly
     6. 🔢 Smart Numbering — Auto-numbered INV-2026-001, QUO-2026-042

5. HOW IT WORKS (3 steps, horizontal on desktop)
   - Section title: "Start creating in 3 steps"
   - Step 1: Pick a template → Step 2: Fill client details → Step 3: Share with client
   - Each step: large circle number (blue), icon, title, short description
   - Arrow connector between steps on desktop

6. DOWNLOAD CTA SECTION
   - Full-width blue (#003FD7) background
   - White text: "Ready to save hours every week?"
   - Subtext: "Download Docevo free for Android. iOS coming soon."
   - White "Download for Android" button (blue text)
   - Small app version text: "Latest: v0.3.1 · 32 MB · Updated today"

7. FOOTER
   - 4 columns: Logo+tagline | Product | Company | Contact
   - Bottom row: "© 2026 Docevo. Made in India 🇮🇳 for service businesses."
   - Links: Privacy Policy, Terms of Service, Contact Us

STYLE NOTES:
- No gradients except subtle hero bg blob
- Cards use white bg + #E2E8F0 border + 14px radius
- Primary buttons: #003FD7 bg, white text, 12px radius, 50px height
- Generous whitespace — padding 80px between sections on desktop
- Mobile-first responsive
- No stock photos — use flat illustrations or app mockups only
```

---

## PROMPT 2: Download Page (`/download`)

```
Design a clean app download page for "Docevo" — a document generation mobile app.

BRAND: Same as landing page.
Background: #F8F9FB
Primary: #003FD7
Font: Plus Jakarta Sans

This page is specifically for downloading the app. Two platform sections side by side (desktop) or stacked (mobile).

PAGE LAYOUT:

1. SMALL HEADER
   - Docevo logo + "Download Docevo" as page title
   - Back to home link (← Home)

2. PAGE HERO (minimal)
   - H1: "Download Docevo"
   - Subtitle: "Free for Android. iOS coming soon."
   - Centered, clean, no illustration needed here

3. PLATFORM CARDS (two cards side by side)

   LEFT CARD — Android (active, primary):
   - White card, 14px radius, blue border on top (4px #003FD7)
   - Header: Android logo icon (green) + "Android"
   - Version badge: "v0.3.1" (blue pill)
   - Build date: "Released June 15, 2026"
   - File size: "32.4 MB"
   - Compatibility: "Android 7.0+"
   - Large primary CTA button: "Download APK" (full width, blue, 54px, download icon)
   - Small text below button: "Direct APK download from Google Drive"
   - Divider line
   - "What's new in v0.3.1" expandable section:
     - Shows changelog in markdown bullet points
     - Collapsed by default, expand arrow
   - QR Code section at bottom:
     - Label: "Scan to download on your phone"
     - QR code box (160x160, centered, black on white)

   RIGHT CARD — iOS (coming soon, muted):
   - White card, 14px radius, grey border on top (4px #E2E8F0)
   - Slightly muted/greyed out appearance
   - Header: Apple logo icon (grey) + "iOS"
   - "Coming Soon" badge (grey pill)
   - Text: "We're working on the iOS version. Sign up to be notified when it launches."
   - Email input field + "Notify Me" button (outlined style)
   - Small text: "No spam. Just one email when we launch."

4. INSTALLATION GUIDE (below cards)
   - Section title: "How to install on Android"
   - Step-by-step list (numbered, with icons):
     1. Tap "Download APK" above
     2. Open the downloaded file on your phone
     3. If prompted, tap "Allow from this source" in settings
     4. Follow installation steps
     5. Open Docevo and start creating!
   - Blue info box: "Why APK? Docevo is not on Google Play yet. Direct APK install is safe — it's the same file we build and sign ourselves."

5. TRUST SIGNALS (bottom)
   - Three items in a row:
     - 🔒 "Safe & Secure — APK signed with our key"
     - 🆓 "Completely Free — No hidden charges"
     - 📴 "Offline Ready — Works without internet"

STYLE NOTES:
- Android card should look more prominent than iOS card
- Use real-looking version number and date (dynamic from Supabase)
- QR code box has subtle border and rounded corners
- Installation steps use numbered circles (blue bg, white number)
```

---

## PROMPT 3: Navbar Component (standalone)

```
Design a sticky top navigation bar for "Docevo" — a mobile app landing page.

SPECS:
- Height: 64px
- Background: white (#FFFFFF)
- Bottom border: 1px solid #E2E8F0
- Sticky on scroll with subtle shadow when scrolled

LEFT SIDE:
- Circular icon: blue (#003FD7) background, white "D" lettermark or small document icon
- Wordmark: "Docevo" in #003FD7, font-weight 700, Plus Jakarta Sans, 20px

CENTER (desktop only, hidden on mobile):
- Nav links: "Features", "Download", "Contact"
- Link style: #64748B text, hover #003FD7, 15px, no underline
- Spacing: 32px between links

RIGHT SIDE:
- "Download App" button: #003FD7 bg, white text, 12px radius, 38px height, 16px horizontal padding
- Mobile: hamburger menu icon (hide nav links on mobile)

STATE: Show active state for current page link (blue color + subtle underline)
```

---

## PROMPT 4: Build Info Card Component

```
Design a "latest build" info card component for a mobile app download page.

This card shows information about the latest Android build fetched from a database.

CARD SPECS:
- White background
- 14px border radius
- 1px border #E2E8F0
- Padding: 20px
- Max width: 480px

CARD CONTENT (top to bottom):

ROW 1 — Version header:
- Left: "Android" label with Android robot icon (green, 20px)
- Right: Version badge "v0.3.1" — blue pill (#EEF2FF bg, #003FD7 text, 8px radius)

ROW 2 — Build metadata (small, inline, grey):
- 📅 "June 15, 2026"  ·  📦 "32.4 MB"  ·  📱 "Android 7.0+"
- Font: 13px, color #64748B
- Items separated by · (middle dot)

ROW 3 — Download button:
- Full width, height 54px, #003FD7 background, white text
- Icon: download arrow on left
- Label: "Download APK"
- Radius: 12px
- Hover: slightly darker blue

ROW 4 — Trust text (centered, small):
- "Direct download from Google Drive · Free"
- 12px, #94A3B8

DIVIDER — thin #E2E8F0 line

ROW 5 — Changelog (expandable):
- Header row: "What's new" + expand/collapse arrow (right)
- When expanded, shows:
  - Section titles in bold: "Added", "Fixed", "Changed"
  - Bullet list items in 14px #434655
  - Max 6 items visible, "Show more" link if longer

ROW 6 — QR Code section:
- Centered label: "Scan on your phone" (13px, grey)
- QR code: 140x140, black on white, 8px radius border
- Below QR: "Points to this download page" (11px, very subtle grey)

OVERALL FEEL: Clean, functional, trustworthy. Like a GitHub release card but mobile-friendly.
```

---

## HOW TO USE THESE PROMPTS

1. Go to **claude.ai** → start a new chat
2. Paste a prompt above
3. Claude will generate HTML/React code for the design
4. Copy the output into the respective component file in `share-renderer/`

Or use **Stitch MCP** directly:
- Tool: `mcp__stitch__generate_screen_from_text`
- Pass the prompt as the `description` parameter
- It will generate a full screen design

---

## REFERENCE: Existing Supabase `app_builds` Fields

These fields are available to display on the page:

| Field | Display As | Example |
|---|---|---|
| `version` | Version badge | "0.3.1" |
| `version_code` | Internal (not shown) | 4 |
| `platform` | Platform icon | "android" |
| `file_name` | File name (small text) | "docevo-0.3.1-release.apk" |
| `file_size` | Human size | "32.4 MB" |
| `download_url` | Button href | "https://drive.google.com/..." |
| `commit_sha` | Small footer text | "ed885ea" |
| `branch` | Small footer text | "release/0.3.1" |
| `changelog` | Expanded changelog | Markdown string |
| `built_at` | Human date | "June 15, 2026" |

---

## REFERENCE: Design System Quick Card

```
Colors:
  Background   #F8F9FB
  White        #FFFFFF
  Primary      #003FD7
  Primary-2    #2F5AF3
  Ink          #191C1E
  Ink-2        #434655
  Subtle       #64748B
  Border       #E2E8F0
  Success      #22C55E
  Warning      #F59E0B

Spacing scale: 4 / 8 / 12 / 16 / 20 / 24 / 32 / 48 / 64 / 80

Radius:
  Card         14px
  Button       12px
  Pill/badge   99px (full round)
  Input        12px

Typography (Plus Jakarta Sans):
  H1           40px / 700 / #191C1E
  H2           28px / 700 / #191C1E
  H3           20px / 600 / #191C1E
  Body         16px / 400 / #434655
  Small        14px / 400 / #64748B
  Micro        12px / 400 / #94A3B8

Button sizes:
  Primary CTA  50px height / full padding 20px
  Secondary    44px height
  Small        36px height
```
