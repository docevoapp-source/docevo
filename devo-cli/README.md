# Devo CLI

Developer CLI for the Docevo project. Handles versioning, builds, git automation, cloud uploads, and full release pipelines — all from one command.

```
devo run android          # setup device + run app
devo build android        # build release APK
devo ship                 # full release pipeline
devo version bump patch   # bump version across all files
devo upload gdrive        # upload APK + get download link
devo status               # project health dashboard
```

---

## Installation

```bash
cd devo-cli/
npm install
npm link
```

Now `devo` is available globally. Verify:

```bash
devo --help
```

---

## First-Time Setup

Run the interactive setup wizard:

```bash
devo config init
```

The wizard walks you through 4 steps with **inline help at every step** — it shows you exactly where to go and what to copy, so you never have to leave the terminal to figure out what a field means.

```
  ╔══════════════════════════════════════╗
  ║  Devo  ·  First-Time Setup          ║
  ╚══════════════════════════════════════╝

  ▸  Step 1/4: Google Drive

   HOW TO GET THIS
  │
  │  1. Go to Google Cloud Console:
  │     https://console.cloud.google.com/apis/credentials
  │  2. Click "+ CREATE CREDENTIALS" → "OAuth client ID"
  │  3. Set Application type = "Web application"
  │  4. Add redirect URI: http://localhost:3333/callback
  │  5. Copy the Client ID and Client Secret
  │
  └──────────────────

  ? OAuth Client ID: 258184774338-xxxxx.apps.googleusercontent.com
  ? OAuth Client Secret: ********
  ? Drive Folder ID: 1aBcDeFgHiJkLmNoPqR
  ✓ Google Drive configured

  ▸  Step 2/4: AWS S3 (optional)
  ...
  ▸  Step 3/4: Supabase
  ...
  ▸  Step 4/4: Android SDK
  ...

  ▸  Setup Complete
  ✓ Configuration saved to .devo.json
```

**Every step includes:**
- What the service is used for
- Step-by-step instructions with direct URLs to the right page
- What the value looks like (examples)
- Warnings about secrets
- Common vendor IDs for Android devices
- "Don't have an account?" links for Supabase, Google Cloud, AWS

All config is saved to `.devo.json` (gitignored). Secrets never touch git.

You can also set values individually:

```bash
devo config set gdrive.folderId 1aBcDeFgHiJkLmNoPqR
devo config set supabase.url https://your-project.supabase.co
devo config show
```

**Error messages also show guides.** If you try `devo upload gdrive` without config, it shows exactly what commands to run:

```
  ✗ Google Drive is not configured yet.

   HOW TO GET THIS
  │  1. Get your OAuth Client ID from: https://console.cloud.google.com/apis/credentials
  │  → devo config set gdrive.clientId YOUR_CLIENT_ID
  │  2. Get your OAuth Client Secret...
  │  → devo config set gdrive.clientSecret YOUR_CLIENT_SECRET
  │  3. Get your Drive Folder ID from the folder URL...
  │  → devo config set gdrive.folderId 1aBcDeFgHiJk...
  └──────────────────
```

---

## Commands

### `devo run <platform>`

Run the app on a device or emulator.

```bash
devo run android           # full setup: udev rules, ADB restart, wait for device, launch
devo run android --no-setup   # skip USB setup, just launch
devo run ios               # expo run:ios
devo run web               # expo start --web
```

**What `devo run android` does:**
1. Checks prerequisites (Java, SDK, ADB)
2. Configures udev rules for your device
3. Disables USB autosuspend (prevents disconnects)
4. Restarts ADB server
5. Waits for device connection
6. Launches `expo run:android`

---

### `devo build <platform>`

Build a release APK.

```bash
devo build android              # build release APK
devo build android --clean      # force clean expo prebuild first
devo build android --install    # build + install on connected device
```

**What it does:**
1. Checks prerequisites
2. Installs npm dependencies (if needed)
3. Runs `expo prebuild` (if android/ missing or `--clean`)
4. Runs `gradlew assembleRelease`
5. Copies APK to `builds/docevo-{version}-release.apk`

Output goes to the `builds/` folder with the version in the filename.

---

### `devo version`

Manage the app version across all files at once.

```bash
devo version show               # show current version + version code
devo version bump patch         # 0.3.0 → 0.3.1
devo version bump minor         # 0.3.0 → 0.4.0
devo version bump major         # 0.3.0 → 1.0.0
devo version set 2.0.0          # set exact version
```

**Files updated on bump/set:**

| File | Field |
|---|---|
| `VERSION` | entire file |
| `package.json` | `version` |
| `app.json` | `expo.version` |
| `app.json` | `expo.android.versionCode` (+1) |

---

### `devo ship`

The main release command. Runs the entire pipeline:

```bash
devo ship                       # interactive full release
devo ship --dry-run             # preview what would happen
devo ship --skip-build          # skip APK build (use existing)
devo ship --skip-upload         # skip cloud upload
devo ship --skip-git            # skip branch/tag/push
devo ship --skip-db             # skip Supabase update
devo ship --clean               # force clean prebuild
```

**Full pipeline flow:**

```
Phase 1: Prepare
  → Check git state (warn if dirty)
  → Ask bump type (patch/minor/major)
  → Generate changelog from commits
  → Show summary + confirm

Phase 2: Version Bump
  → Update VERSION, package.json, app.json
  → Prepend changelog to CHANGELOG.md

Phase 3: Git
  → Create branch: release/{version}
  → Commit version bump + changelog
  → Create tag: v{version}
  → Push branch + tags to origin

Phase 4: Build
  → Install dependencies
  → Expo prebuild
  → Gradle assembleRelease
  → Copy APK to builds/

Phase 5: Distribute
  → Upload APK to Google Drive
  → Set "anyone with link" permission
  → Upload to S3 (if configured)
  → Save build record to Supabase
  → Print download link
```

**Example output:**

```
  ╔══════════════════════════════════════════╗
  ║  ✓  v0.3.1 shipped!                     ║
  ║                                          ║
  ║  Tag:      v0.3.1                        ║
  ║  Branch:   release/0.3.1                 ║
  ║  APK:      docevo-0.3.1-release.apk      ║
  ║  Size:     32.4 MB                       ║
  ║                                          ║
  ║  Download: https://drive.google.com/...  ║
  ╚══════════════════════════════════════════╝
```

---

### `devo upload <target>`

Upload a build to cloud storage.

```bash
devo upload gdrive              # upload latest APK to Google Drive
devo upload gdrive -f ./my.apk  # upload specific file
devo upload s3                  # upload to S3
```

**Google Drive first-time auth:**

On the first `devo upload gdrive`, a browser window opens for Google OAuth consent. Grant access, and the refresh token is saved to `devo-cli/.credentials/gdrive-token.json` (gitignored). All subsequent uploads are automatic.

**Getting your Google Drive folder ID:**

1. Open Google Drive in browser
2. Create a folder (e.g., "Docevo Builds")
3. Open the folder
4. Copy the ID from the URL: `https://drive.google.com/drive/folders/`**`1aBcDeFgHiJkLmNoPqR`**
5. Run: `devo config set gdrive.folderId 1aBcDeFgHiJkLmNoPqR`

---

### `devo db`

Database operations for Supabase.

```bash
devo db setup                   # interactive connection setup
devo db status                  # show connection health + recent builds
devo db migrate                 # list available migrations
devo db migrate --file schema.sql  # run specific SQL file
devo db seed                    # seed development data
```

**`devo db setup` flow:**

1. Prompts for Supabase URL (auto-detects from `.env` if present)
2. Prompts for service role key
3. Tests connection
4. Creates `app_builds` table if missing
5. Saves config to `.devo.json`

---

### `devo git`

Git automation for releases.

```bash
devo git branch                 # create release/{version} branch
devo git branch --push          # create + push to remote
devo git tag                    # tag with v{version}
devo git tag --push             # tag + push tags
devo git changelog              # generate changelog from commits
devo git changelog --write      # generate + write to CHANGELOG.md
```

**Changelog generation** parses conventional commits:

| Prefix | Category |
|---|---|
| `feat:` | Added |
| `fix:` | Fixed |
| `refactor:` | Changed |
| `perf:` | Performance |
| `docs:` | Documentation |
| `chore:` | Maintenance |

---

### `devo status`

Project health dashboard at a glance.

```bash
devo status
```

```
  Docevo v0.3.0 (code: 1)  ·  com.anonymous.docevo
  ────────────────────────────────────────────

  Git        main (clean) · 3 ahead
  Node       v22.15.0 · node_modules ✓
  Java       17.0.11
  Android    ✓ RMX3630 (abc123)
  Supabase   ✓ connected · ptowydxc...
  GDrive     ✓ authenticated

  Last build docevo-0.3.0-release.apk · 32.4 MB · 2 hours ago
  Last tag   v0.3.0
```

---

### `devo config`

Manage CLI configuration.

```bash
devo config init                # interactive first-time setup
devo config show                # print all config
devo config show --json         # print as JSON (secrets masked)
devo config get gdrive.folderId # get single value
devo config set s3.region ap-south-1  # set single value
```

---

## Config Reference

All config lives in `.devo.json` at the project root (gitignored).

| Key | Description | Example |
|---|---|---|
| `project.name` | App name | `docevo` |
| `project.package` | Android package | `com.anonymous.docevo` |
| `android.sdkPath` | Android SDK location | `/home/user/Android/Sdk` |
| `android.vendorIds` | USB vendor IDs for udev | `["22d9"]` |
| `git.remote` | Git remote name | `origin` |
| `git.mainBranch` | Main branch | `main` |
| `git.branchPrefix` | Release branch prefix | `release/` |
| `git.tagPrefix` | Tag prefix | `v` |
| `git.autoPush` | Auto-push on ship | `true` |
| `gdrive.clientId` | Google OAuth client ID | `258184...` |
| `gdrive.clientSecret` | Google OAuth client secret | `GOCSPX-...` |
| `gdrive.folderId` | Target Drive folder | `1aBcDeF...` |
| `s3.bucket` | S3 bucket name | `docevo-releases` |
| `s3.region` | AWS region | `ap-south-1` |
| `s3.urlExpiry` | Pre-signed URL expiry (sec) | `604800` (7 days) |
| `supabase.url` | Supabase project URL | `https://xyz.supabase.co` |
| `supabase.serviceRoleKey` | Supabase service role key | `eyJhbG...` |
| `supabase.buildsTable` | Table name for build records | `app_builds` |
| `builds.outputDir` | Where APKs are saved | `./builds` |
| `builds.namePattern` | APK filename pattern | `docevo-{version}-release.apk` |

---

## File Structure

```
devo-cli/
├── bin/devo.js                 # Entry point
├── src/
│   ├── cli.js                  # Command registration
│   ├── commands/
│   │   ├── run.js              # devo run
│   │   ├── build.js            # devo build
│   │   ├── version.js          # devo version
│   │   ├── ship.js             # devo ship
│   │   ├── upload.js           # devo upload
│   │   ├── db.js               # devo db
│   │   ├── git.js              # devo git
│   │   ├── status.js           # devo status
│   │   └── config.js           # devo config
│   ├── core/
│   │   ├── version-manager.js  # Read/write version files
│   │   ├── build-android.js    # Gradle build pipeline
│   │   ├── device-manager.js   # ADB + USB device setup
│   │   ├── git-ops.js          # Branch, tag, push
│   │   └── changelog-generator.js
│   ├── integrations/
│   │   ├── gdrive.js           # Google Drive API
│   │   ├── s3.js               # AWS S3
│   │   └── supabase.js         # Build records DB
│   ├── ui/
│   │   ├── banner.js           # ASCII banners
│   │   ├── logger.js           # Colored output
│   │   ├── spinner.js          # Progress spinners
│   │   └── prompts.js          # Interactive prompts
│   └── utils/
│       ├── config.js           # .devo.json read/write
│       ├── paths.js            # Project path resolution
│       ├── shell.js            # Command execution
│       └── validators.js       # Input validation
├── .credentials/               # OAuth tokens (gitignored)
├── package.json
└── PLAN.md                     # Architecture plan
```

---

## Quick Start

```bash
# 1. Install
cd devo-cli && npm install && npm link

# 2. Setup
devo config init

# 3. Check everything
devo status

# 4. Develop
devo run android

# 5. Release
devo ship
```

---

## Troubleshooting

**`devo: command not found`**

```bash
cd devo-cli && npm link
```

**Google Drive auth fails**

```bash
# Re-authenticate
rm devo-cli/.credentials/gdrive-token.json
devo upload gdrive
```

**ADB device not detected**

```bash
# Add your device vendor ID (find it with lsusb)
lsusb | grep -i android
devo config set android.vendorIds 22d9,04e8
devo run android
```

**Supabase connection error**

```bash
devo db setup    # re-run interactive setup
devo db status   # verify connection
```

**Build fails at Gradle step**

```bash
devo build android --clean    # force clean prebuild
```
