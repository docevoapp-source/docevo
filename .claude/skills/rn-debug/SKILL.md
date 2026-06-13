---
name: rn-debug
description: Debug React Native / Expo app crashes and runtime issues on a physical Android device or emulator using adb. Trigger when the user says the app "crashes", "closes when opening", "stops", "won't open", "freezes", shows a white/blank screen, or asks to "check device logs", "get crash log", "debug on device", or "why is the app not working" for this React Native app.
---

# React Native On-Device Debugging

Workflow for diagnosing app crashes on Android devices for this Expo project.

## Setup

`adb` is NOT on PATH. Always use the full path:

```bash
A=~/Android/Sdk/platform-tools/adb
```

App package name: `com.anonymous.docevo` (defined in `app.json` → `expo.android.package`).

## Step 1 — Verify device connection

```bash
$A devices
```

- `unauthorized` → tell the user to unlock the phone and tap **Allow** on the
  "Allow USB debugging?" dialog. If no dialog: replug cable, or
  Settings → Developer options → Revoke USB debugging authorizations, then replug.
- Empty list → cable/USB-debugging not enabled.

## Step 2 — Reproduce the crash and capture logs

Clear the log, launch the app, wait, then dump:

```bash
$A logcat -c
$A shell monkey -p com.anonymous.docevo -c android.intent.category.LAUNCHER 1
sleep 6
$A logcat -d -v brief | grep -E "AndroidRuntime|FATAL" -A 2 | head -60
```

The line after `FATAL EXCEPTION` names the exception and the first `at ...` frames
name the failing module. If the grep is empty, find the app pid in the log
(`Start proc NNNN:com.anonymous.docevo`) and dump `grep -E "^[EF]/" | grep NNNN`.

## Step 3 — Diagnose by crash signature

| Signature | Cause | Fix |
|---|---|---|
| `NoSuchMethodError` / `NoClassDefFoundError` in `expo.modules.*` | An expo-* package version doesn't match expo-modules-core (often a transitive dep resolved too new) | `npm ls <package>`; pin with `CI=1 npx expo install <package>` |
| Crash in a native lib (`libreact_*`, codegen, Fabric) right at launch | Native module compiled against wrong RN version | `CI=1 npx expo install --check`, fix flagged packages |
| "Unable to load script from assets" / instant close of a **debug** APK | Debug builds need Metro; no JS bundled | Build release: `./build-apk.sh` (already uses `assembleRelease`) |
| Crash only after JS loads (red screen text in log) | JS error | `$A logcat -d \| grep -E "ReactNativeJS"` |

## Step 4 — Verify dependency health (do this on ANY version-related crash)

```bash
CI=1 npx expo install --check          # flags SDK-mismatched packages
npm ls <suspect-package>                # shows who pulls in a transitive dep
```

Rules learned the hard way in this project:
- **Never** install expo-* / RN native packages with plain `npm install pkg@ver`
  — always `npx expo install pkg` so the SDK 54-matched version is chosen.
- A package can **compile fine but crash at runtime** when its version predates
  or postdates the installed expo-modules-core / RN 0.81 New Architecture.
- Transitive deps (e.g. `@expo/vector-icons` → `expo-font`) can resolve too new;
  pinning the package as a direct dependency via `expo install` fixes hoisting.

## Step 5 — Rebuild, reinstall, verify

```bash
./build-apk.sh --clean
$A install -r android/app/build/outputs/apk/release/app-release.apk
$A logcat -c && $A shell monkey -p com.anonymous.docevo -c android.intent.category.LAUNCHER 1
sleep 6
$A logcat -d | grep -E "FATAL" || echo "no crash — app is running"
```

Confirm the app stayed up:

```bash
$A shell pidof com.anonymous.docevo   # non-empty pid = still alive
```
