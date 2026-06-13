# Devo CLI — Complete Plan

> A developer CLI tool for the Docevo project that handles versioning, device builds,
> git automation, APK distribution, and cloud integration — all from one command.

---

## 1. What Is Devo CLI?

A **Node.js CLI tool** (like `nvm`, `eas`, `vercel`) installed globally or linked locally.
You type `devo <command>` in your terminal and it handles the full lifecycle:

```
devo run android          # setup device + run app
devo build android        # build release APK
devo ship                 # build + upload + tag + update DB
devo version bump patch   # 0.3.0 → 0.3.1
devo upload gdrive        # upload latest APK to Google Drive
devo db setup             # connect & verify Supabase
```

---

## 2. Installation (nvm-style)

### Option A: npm link (development)
```bash
cd devo-cli/
npm install
npm link          # now `devo` is available globally
```

### Option B: Global install (later, for team)
```bash
npm install -g @docevo/cli
```

### Option C: Shell alias (simplest)
```bash
# Added to ~/.bashrc or ~/.zshrc
alias devo="node /path/to/docevo/devo-cli/bin/devo.js"
```

**Recommended for now: Option A (npm link)** — works immediately, no publish needed.

---

## 3. Full Command Tree

```
devo
 ├── run <platform>                  # Run app on device/emulator
 │    ├── android [--device]         # ADB setup + expo run:android
 │    ├── ios                        # expo run:ios
 │    └── web                        # expo start --web
 │
 ├── build <platform>                # Build release artifacts
 │    ├── android [--clean]          # Gradle assembleRelease (from build-apk.sh)
 │    ├── ios                        # xcodebuild (future)
 │    └── web                        # expo export --platform web (future)
 │
 ├── version                         # Version management
 │    ├── show                       # Show current version (from VERSION file)
 │    ├── bump <patch|minor|major>   # Bump version in VERSION + app.json + package.json
 │    └── set <x.y.z>               # Set exact version
 │
 ├── ship [--track internal|beta|production]   # Full release pipeline
 │    │   (build → changelog → tag → upload → update DB)
 │    └── --dry-run                  # Show what would happen
 │
 ├── upload <target>                 # Upload built artifacts
 │    ├── gdrive [--file <path>]     # Upload to Google Drive folder
 │    └── s3 [--file <path>]         # Upload to S3 bucket (future)
 │
 ├── db                              # Database operations
 │    ├── setup                      # Connect & verify Supabase
 │    ├── migrate                    # Run pending migrations
 │    ├── seed                       # Seed dev data
 │    └── status                     # Show connection & table stats
 │
 ├── git                             # Git automation
 │    ├── branch                     # Create version branch (release/0.3.1)
 │    ├── tag                        # Tag current commit with version
 │    └── changelog                  # Generate changelog from commits
 │
 ├── status                          # Show project health dashboard
 │
 ├── config                          # Manage devo settings
 │    ├── show                       # Print current config
 │    ├── set <key> <value>          # Set a config value
 │    └── init                       # Interactive first-time setup
 │
 └── help                            # Show help
```

---

## 4. Detailed Command Flows

### 4.1 `devo run android`

Absorbs everything from `run-android.sh` + adds improvements:

```
┌─────────────────────────────────────────────┐
│  devo run android                           │
├─────────────────────────────────────────────┤
│  1. Check prerequisites (ADB, SDK, Java)    │
│  2. Setup udev rules (OPPO / generic)       │
│  3. Disable USB autosuspend                 │
│  4. Restart ADB server                      │
│  5. Wait for device connection              │
│  6. Show connected devices                  │
│  7. Start expo run:android                  │
│  8. Watch mode: monitor for crashes/logs    │
└─────────────────────────────────────────────┘
```

**Enhancements over run-android.sh:**
- Auto-detect vendor ID (not hardcoded to OPPO `22d9`)
- Device selection menu when multiple devices connected
- Configurable ADB path via `devo config`
- Log streaming with color-coded priority levels

---

### 4.2 `devo build android`

Absorbs everything from `build-apk.sh` + adds git integration:

```
┌──────────────────────────────────────────────────┐
│  devo build android                              │
├──────────────────────────────────────────────────┤
│  1. Read version from VERSION file               │
│  2. Verify clean git state (warn if dirty)       │
│  3. Check prerequisites (Java, SDK, node_modules)│
│  4. Run expo prebuild (if needed or --clean)     │
│  5. Run gradlew assembleRelease                  │
│  6. Rename APK → docevo-0.3.1-release.apk       │
│  7. Print size, path, elapsed time               │
│  8. Optionally install on device (--install)     │
└──────────────────────────────────────────────────┘
```

**Output:** `builds/docevo-{version}-release.apk`

**Flags:**
- `--clean` — force `expo prebuild --clean`
- `--install` — auto `adb install` after build
- `--no-cache` — skip Gradle cache

---

### 4.3 `devo version bump <level>`

Manages version across all files atomically:

```
┌─────────────────────────────────────────────────────┐
│  devo version bump patch                            │
├─────────────────────────────────────────────────────┤
│  1. Read current: VERSION=0.3.0                     │
│  2. Calculate next: 0.3.0 → 0.3.1                  │
│  3. Update VERSION file                             │
│  4. Update package.json .version                    │
│  5. Update app.json .expo.version                   │
│  6. Update app.json .expo.android.versionCode (+1)  │
│  7. Print summary of changes                        │
│  8. (Does NOT commit — user controls git)           │
└─────────────────────────────────────────────────────┘
```

**Files touched:**
| File | Field | Example |
|------|-------|---------|
| `VERSION` | entire file | `0.3.1` |
| `package.json` | `.version` | `"0.3.1"` |
| `app.json` | `.expo.version` | `"0.3.1"` |
| `app.json` | `.expo.android.versionCode` | `4` (auto-increment) |

---

### 4.4 `devo ship` — The Full Pipeline

This is the main power command. Runs the entire release flow:

```
┌─────────────────────────────────────────────────────────────────┐
│  devo ship                                                      │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  PHASE 1: Prepare                                               │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  1. Check clean git state                                 │  │
│  │  2. Bump version (asks: patch/minor/major)                │  │
│  │  3. Generate changelog from git commits since last tag    │  │
│  │  4. Show summary & confirm                                │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                 │
│  PHASE 2: Git                                                   │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  5. Create branch: release/{version}                      │  │
│  │  6. Commit version bump + changelog                       │  │
│  │  7. Tag: v{version}                                       │  │
│  │  8. Push branch + tag to origin                           │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                 │
│  PHASE 3: Build                                                 │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  9. Run full Android build (gradle assembleRelease)       │  │
│  │  10. Rename APK: docevo-{version}-release.apk             │  │
│  │  11. Copy to builds/ folder                               │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                 │
│  PHASE 4: Distribute                                            │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  12. Upload APK to Google Drive                           │  │
│  │  13. Generate shareable download link                     │  │
│  │  14. Update Supabase builds table with:                   │  │
│  │      - version, download_url, changelog                   │  │
│  │      - build_size, commit_sha, built_at                   │  │
│  │  15. Print release summary with download link             │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Changelog auto-generation format:**
```
## v0.3.1 (2026-06-15)

### Added
- Template mini-preview component
- Table editor in template sections
- Image picker sheet for logo/photos

### Changed
- Improved renderer performance for large documents
- Updated photography pack with new section types

### Fixed
- Database migration crash on first launch
- Preview mode scroll position reset
```

Generated from conventional commits (`feat:` → Added, `fix:` → Fixed, `refactor:` → Changed).

---

### 4.5 `devo upload gdrive`

Uses Google Drive API v3 (service account or OAuth2):

```
┌──────────────────────────────────────────────────────────┐
│  devo upload gdrive                                      │
├──────────────────────────────────────────────────────────┤
│  1. Find latest APK in builds/                           │
│  2. Authenticate with Google Drive                       │
│     - First time: OAuth2 flow → save refresh token       │
│     - After: use stored refresh token                    │
│  3. Upload to configured Drive folder                    │
│  4. Set file as "anyone with link can download"          │
│  5. Return shareable download URL                        │
│  6. Print: "Download: https://drive.google.com/..."      │
└──────────────────────────────────────────────────────────┘
```

**Auth approach:** Use the existing Google OAuth web client credentials
(`258184774338-...apps.googleusercontent.com`). On first run, open browser
for consent, store refresh token in `devo-cli/.credentials/gdrive-token.json`
(gitignored).

**Config:**
```json
{
  "gdrive": {
    "folderId": "<Google Drive folder ID for APK uploads>",
    "shareMode": "anyone_with_link"
  }
}
```

---

### 4.6 `devo upload s3` (future)

```
┌──────────────────────────────────────────────────────────┐
│  devo upload s3                                          │
├──────────────────────────────────────────────────────────┤
│  1. Find latest APK in builds/                           │
│  2. Use AWS credentials from config/env                  │
│  3. Upload to s3://{bucket}/releases/{version}/          │
│  4. Generate pre-signed download URL (7-day expiry)      │
│  5. Print URL                                            │
└──────────────────────────────────────────────────────────┘
```

---

### 4.7 `devo db setup`

Interactive Supabase connection setup:

```
┌──────────────────────────────────────────────────────────┐
│  devo db setup                                           │
├──────────────────────────────────────────────────────────┤
│  1. Prompt for Supabase URL (or read from .env)          │
│  2. Prompt for service role key                          │
│  3. Test connection (query pg_stat_activity)              │
│  4. Verify schema exists (check tables count)            │
│  5. Save config to devo-cli/.devo.json                   │
│  6. Print: "Connected to Docevo DB (16 tables, 33 idx)"  │
└──────────────────────────────────────────────────────────┘
```

Also supports:
- `devo db migrate` — applies SQL files from `backend/phase2/schema/`
- `devo db seed` — runs seed SQL from `backend/phase2/seed/`
- `devo db status` — shows table counts, last migration, connection health

---

### 4.8 `devo status`

Project health dashboard:

```
$ devo status

  Docevo v0.3.0  ·  com.anonymous.docevo
  ──────────────────────────────────────

  Git       main (clean)  ·  3 commits ahead of origin
  Node      v22.15.0  ·  node_modules up-to-date
  Java      17.0.11  ·  Gradle 8.x
  Android   SDK 35  ·  ADB connected (RMX3630)
  Supabase  ✓ connected  ·  16 tables  ·  ap-south-1
  GDrive    ✓ authenticated  ·  folder: Docevo Builds

  Last build   0.3.0  ·  32.4 MB  ·  2 hours ago
  Last ship    0.2.0  ·  v0.2.0 tag  ·  3 days ago
```

---

## 5. Project Structure

```
devo-cli/
├── bin/
│   └── devo.js                    # Entry point (#!/usr/bin/env node)
│
├── src/
│   ├── cli.js                     # Commander.js command registration
│   │
│   ├── commands/
│   │   ├── run.js                 # devo run <platform>
│   │   ├── build.js               # devo build <platform>
│   │   ├── version.js             # devo version bump/show/set
│   │   ├── ship.js                # devo ship (full pipeline)
│   │   ├── upload.js              # devo upload gdrive/s3
│   │   ├── db.js                  # devo db setup/migrate/seed/status
│   │   ├── git.js                 # devo git branch/tag/changelog
│   │   ├── status.js              # devo status
│   │   └── config.js              # devo config show/set/init
│   │
│   ├── core/
│   │   ├── version-manager.js     # Read/write VERSION, app.json, package.json
│   │   ├── build-android.js       # Gradle build logic (from build-apk.sh)
│   │   ├── device-manager.js      # ADB, udev, device detection (from run-android.sh)
│   │   ├── changelog-generator.js # Parse git log → grouped changelog
│   │   └── git-ops.js             # Branch, tag, push operations
│   │
│   ├── integrations/
│   │   ├── gdrive.js              # Google Drive API v3 (upload, share link)
│   │   ├── s3.js                  # AWS S3 upload + presigned URL (future)
│   │   └── supabase.js            # Supabase client for builds table
│   │
│   ├── ui/
│   │   ├── spinner.js             # Terminal spinner (ora)
│   │   ├── prompts.js             # Interactive prompts (inquirer)
│   │   ├── banner.js              # ASCII art banner + colors
│   │   └── logger.js              # Colored log output (chalk)
│   │
│   └── utils/
│       ├── config.js              # Read/write .devo.json
│       ├── paths.js               # Resolve project root, builds dir, etc.
│       ├── shell.js               # Spawn child processes with streaming
│       └── validators.js          # Semver validation, path checks
│
├── templates/
│   └── changelog.hbs              # Changelog template (handlebars)
│
├── .credentials/                  # Gitignored — OAuth tokens stored here
│   └── .gitkeep
│
├── package.json
├── .gitignore
├── PLAN.md                        # This file
└── README.md                      # Usage docs (generated after build)
```

---

## 6. Tech Stack (CLI internals)

| Dependency | Purpose | Why |
|---|---|---|
| **commander** | Command parsing | Industry standard, clean subcommand API |
| **chalk** | Terminal colors | Zero-dep, fast |
| **ora** | Spinners | Same spinner style as build-apk.sh |
| **inquirer** | Interactive prompts | Device selection, version bump type |
| **googleapis** | Google Drive API | Official SDK, OAuth2 built-in |
| **@supabase/supabase-js** | DB operations | Already in main project |
| **semver** | Version parsing/bumping | Handles edge cases correctly |
| **execa** | Child process execution | Better than child_process (streaming, promises) |
| **simple-git** | Git operations | Programmatic git (branch, tag, log) |

**No TypeScript for the CLI** — plain JS with JSDoc for speed and zero build step.
Run directly with `node bin/devo.js`.

---

## 7. Config File: `.devo.json`

Lives in project root (`docevo/.devo.json`), gitignored:

```json
{
  "project": {
    "name": "docevo",
    "package": "com.anonymous.docevo",
    "platforms": ["android"]
  },
  "android": {
    "sdkPath": "/home/harry/Android/Sdk",
    "adbPath": "/home/harry/Android/Sdk/platform-tools/adb",
    "vendorIds": ["22d9"],
    "buildType": "release",
    "keystorePath": null
  },
  "git": {
    "remote": "origin",
    "mainBranch": "main",
    "branchPrefix": "release/",
    "tagPrefix": "v",
    "autoCommit": true,
    "autoPush": true
  },
  "gdrive": {
    "clientId": null,
    "folderId": null,
    "shareMode": "anyone_with_link"
  },
  "s3": {
    "bucket": null,
    "region": null,
    "prefix": "releases/"
  },
  "supabase": {
    "url": "https://ptowydxccxsnlnbawsyy.supabase.co",
    "serviceRoleKey": null,
    "buildsTable": "app_builds"
  },
  "builds": {
    "outputDir": "./builds",
    "namePattern": "docevo-{version}-release.apk"
  }
}
```

---

## 8. Supabase `app_builds` Table

New table to track every release:

```sql
CREATE TABLE IF NOT EXISTS app_builds (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  version       text NOT NULL,
  version_code  integer NOT NULL,
  platform      text NOT NULL DEFAULT 'android',
  build_type    text NOT NULL DEFAULT 'release',
  file_name     text NOT NULL,
  file_size     bigint,
  download_url  text,
  gdrive_file_id text,
  commit_sha    text,
  branch        text,
  changelog     text,
  built_by      text DEFAULT 'devo-cli',
  built_at      timestamptz NOT NULL DEFAULT now(),
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_app_builds_version ON app_builds(version);
CREATE INDEX idx_app_builds_platform ON app_builds(platform);
```

---

## 9. Git Automation Flow

When running `devo ship` or `devo git branch`:

```
main ──●──●──●──●
                  \
                   ● release/0.3.1   ← branch created
                   │
                   ● "chore: bump version to 0.3.1"
                   │   + VERSION, package.json, app.json updated
                   │
                   ● "docs: changelog for v0.3.1"
                   │   + CHANGELOG.md prepended
                   │
                   ◆ v0.3.1          ← git tag
                   │
                   → push to origin
                   │
                   → build APK
                   │
                   → upload + update DB
```

**Branch naming:** `release/{version}` (e.g., `release/0.3.1`)
**Tag naming:** `v{version}` (e.g., `v0.3.1`)
**Commits:** conventional format (`chore:`, `docs:`)

---

## 10. Google Drive Upload Flow

```
┌─────────────┐     ┌──────────────────┐     ┌──────────────┐
│  Local APK  │────▶│  Google Drive API │────▶│  Shared Link │
│  builds/    │     │  v3 (OAuth2)     │     │  anyone can  │
│             │     │                  │     │  download    │
└─────────────┘     └──────────────────┘     └──────────────┘
                            │
                            ▼
                    ┌──────────────────┐
                    │  Supabase        │
                    │  app_builds      │
                    │  .download_url   │
                    └──────────────────┘
```

**First-time setup:**
1. `devo config init` → asks for Google Drive folder ID
2. Opens browser → Google OAuth consent screen
3. User grants Drive file access
4. Refresh token stored in `devo-cli/.credentials/gdrive-token.json`
5. All subsequent uploads use stored token (auto-refresh)

**Upload flow:**
1. Read APK from `builds/docevo-{version}-release.apk`
2. Upload to configured Drive folder with resumable upload
3. Set permission: `{ type: 'anyone', role: 'reader' }`
4. Get web content link: `https://drive.google.com/uc?id={fileId}&export=download`
5. Store URL in Supabase `app_builds.download_url`
6. Print link to terminal

---

## 11. Implementation Phases

### Phase A: Foundation (do first)
- [ ] Scaffold `devo-cli/` with package.json, bin entry
- [ ] Implement `bin/devo.js` + `src/cli.js` (commander setup)
- [ ] Implement `devo status` (project health check)
- [ ] Implement `devo version show/bump/set`
- [ ] Implement `devo config init/show/set`
- [ ] npm link and test

### Phase B: Build & Run (absorb existing scripts)
- [ ] Port `run-android.sh` → `devo run android`
- [ ] Port `build-apk.sh` → `devo build android`
- [ ] Add device auto-detection
- [ ] Add APK rename + copy to `builds/`

### Phase C: Git Automation
- [ ] Implement `devo git branch` (create release branch)
- [ ] Implement `devo git tag` (tag with version)
- [ ] Implement `devo git changelog` (parse conventional commits)
- [ ] Write changelog to CHANGELOG.md

### Phase D: Cloud Integration
- [ ] Implement `devo upload gdrive` (OAuth2 + upload + share link)
- [ ] Implement `devo db setup` (Supabase connection)
- [ ] Implement `devo db status/migrate/seed`
- [ ] Create `app_builds` table migration

### Phase E: Ship Pipeline
- [ ] Implement `devo ship` (combines all phases)
- [ ] Add `--dry-run` flag
- [ ] Add interactive prompts for confirmation
- [ ] End-to-end test: bump → branch → build → upload → DB update

### Phase F: Polish (later)
- [ ] `devo upload s3`
- [ ] `devo run ios` / `devo build ios`
- [ ] `devo run web`
- [ ] Auto-update checker for devo itself
- [ ] Shell completions (bash/zsh)

---

## 12. Example Session

```bash
$ devo ship

  ╔══════════════════════════════════╗
  ║  Docevo  ·  Ship Release        ║
  ╚══════════════════════════════════╝

  Current version: 0.3.0
  ? Bump type: (patch / minor / major) › patch
  → New version: 0.3.1

  ▸ Generating changelog...
    Found 7 commits since v0.3.0

    ## v0.3.1 (2026-06-15)
    ### Added
    - Template mini-preview component
    - Table editor in template sections
    ### Fixed
    - Database migration on first launch

  ? Proceed with release 0.3.1? (Y/n) › Y

  ▸ Bumping version...
    ✓ VERSION → 0.3.1
    ✓ package.json → 0.3.1
    ✓ app.json → 0.3.1 (versionCode: 4)

  ▸ Git operations...
    ✓ Branch: release/0.3.1
    ✓ Commit: chore: bump version to 0.3.1
    ✓ Commit: docs: changelog for v0.3.1
    ✓ Tag: v0.3.1
    ✓ Pushed to origin

  ▸ Building APK...
    ⠸ Compiling… (first build ~5 min · cached ~30 s)
    ✓ Build complete (47s · 32.4 MB)
    → builds/docevo-0.3.1-release.apk

  ▸ Uploading to Google Drive...
    ⠸ Uploading docevo-0.3.1-release.apk (32.4 MB)...
    ✓ Uploaded to Docevo Builds/
    ✓ Share link created

  ▸ Updating Supabase...
    ✓ Build record saved to app_builds

  ╔══════════════════════════════════════════╗
  ║  ✓  v0.3.1 shipped!                     ║
  ╠══════════════════════════════════════════╣
  ║  APK:    builds/docevo-0.3.1-release.apk║
  ║  Size:   32.4 MB                        ║
  ║  Tag:    v0.3.1                          ║
  ║  Branch: release/0.3.1                   ║
  ║                                          ║
  ║  Download:                               ║
  ║  https://drive.google.com/uc?id=1x...   ║
  ╚══════════════════════════════════════════╝
```

---

## 13. Files to Gitignore

Add to project root `.gitignore`:
```
# Devo CLI credentials & local config
devo-cli/.credentials/
.devo.json
builds/
```

---

## 14. Dependencies on Existing Project

| What devo reads/writes | Location |
|---|---|
| VERSION | `./VERSION` |
| App version | `./app.json` → `.expo.version`, `.expo.android.versionCode` |
| Package version | `./package.json` → `.version` |
| Changelog | `./CHANGELOG.md` |
| Android SDK | `$ANDROID_HOME` or `~/Android/Sdk` |
| Git history | `.git/` |
| Supabase config | `./supabase/config.toml`, `.env` |
| Build output | `./android/app/build/outputs/apk/release/` |
| Stored builds | `./builds/` (new, created by devo) |
| OAuth tokens | `./devo-cli/.credentials/` (gitignored) |
| CLI config | `./.devo.json` (gitignored) |

---

## 15. Security Notes

- OAuth refresh tokens stored in `.credentials/` — gitignored, never committed
- Supabase service role key stored in `.devo.json` — gitignored
- Google Drive folder set to "anyone with link" — no public listing
- Pre-signed S3 URLs expire after 7 days
- No secrets in CLI source code — all from config or env
