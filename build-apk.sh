#!/bin/bash
set -euo pipefail

# ── Colours (disabled when not a tty) ─────────────────────────────────────────
if [ -t 1 ]; then
  B='\033[1m' D='\033[2m' R='\033[0m'
  RED='\033[31m' GRN='\033[32m' BLU='\033[34m' CYN='\033[36m' YLW='\033[33m'
else
  B='' D='' R='' RED='' GRN='' BLU='' CYN='' YLW=''
fi

# ── Flags ──────────────────────────────────────────────────────────────────────
CLEAN=false
for arg in "$@"; do [[ $arg == --clean || $arg == -c ]] && CLEAN=true || true; done

# ── Helpers ────────────────────────────────────────────────────────────────────
T0=$(date +%s)
elapsed() { printf "%ds" $(( $(date +%s) - T0 )); }

step() { printf "\n${B}${BLU}  ▸${R}  ${B}%s${R}\n" "$1"; }
ok()   { printf "  ${GRN}✓${R}  %s\n" "$1"; }
skip() { printf "  ${YLW}○${R}  ${D}%s${R}\n" "$1"; }
die()  { printf "\n  ${RED}✗${R}  ${B}%s${R}\n\n" "$1" >&2; exit 1; }

# ── Spinner ────────────────────────────────────────────────────────────────────
SPIN_PID=''
trap 'stop_spin' EXIT INT TERM

start_spin() {
  ( FRAMES='⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏'; i=0
    while true; do
      printf "\r  ${CYN}${FRAMES:$((i%10)):1}${R}  ${D}%s${R}" "$1"
      sleep 0.08; i=$((i+1))
    done ) &
  SPIN_PID=$!
}

stop_spin() {
  if [ -n "$SPIN_PID" ]; then
    kill "$SPIN_PID" 2>/dev/null || true
    wait "$SPIN_PID" 2>/dev/null || true
    SPIN_PID=''
  fi
  printf "\r\033[K"
}

# ── Banner ─────────────────────────────────────────────────────────────────────
printf "\n${B}${BLU}  ╔══════════════════════════════════╗${R}\n"
printf   "${B}${BLU}  ║${R}  ${B}Docevo  ·  APK Builder${R}         ${B}${BLU}║${R}\n"
printf   "${B}${BLU}  ╚══════════════════════════════════╝${R}\n"

# ── 1. Prerequisites ───────────────────────────────────────────────────────────
step "Environment"
command -v java &>/dev/null || die "Java not found — sudo apt install openjdk-17-jdk"
if [ -z "${ANDROID_HOME:-}" ]; then
  [ -d "$HOME/Android/Sdk" ] && export ANDROID_HOME="$HOME/Android/Sdk" \
    || die "ANDROID_HOME not set — install Android Studio"
fi
export PATH="$PATH:$ANDROID_HOME/platform-tools:$ANDROID_HOME/tools"
JAVA_VER=$(java -version 2>&1 | grep -o '"[^"]*"' | head -1)
ok "Java $JAVA_VER  ·  SDK → $ANDROID_HOME"

# ── 2. JS dependencies ─────────────────────────────────────────────────────────
step "JS dependencies"
if [ -d node_modules ] && [ -f node_modules/.package-lock.json ] && \
   [ package-lock.json -ot node_modules/.package-lock.json ]; then
  skip "Already up-to-date"
else
  start_spin "Installing packages…"
  npm ci --silent >/dev/null 2>&1
  stop_spin
  ok "Packages installed"
fi

# ── 3. Expo prebuild ───────────────────────────────────────────────────────────
step "Expo prebuild"
if [ -d android ] && [ "$CLEAN" = false ]; then
  skip "android/ exists — run with --clean to regenerate"
else
  start_spin "Generating native project…"
  CI=1 npx expo prebuild --platform android --clean >/tmp/docevo-prebuild.log 2>&1 || {
    stop_spin
    grep -v "^$" /tmp/docevo-prebuild.log | tail -30
    die "Prebuild failed"
  }
  stop_spin
  ok "Native project ready"
fi

# ── 4. Gradle build ────────────────────────────────────────────────────────────
step "Building APK"
GRADLE_LOG=$(mktemp)
cd android

start_spin "Compiling…  (first build ~5 min · cached ~30 s)"
set +e
./gradlew assembleRelease \
  --quiet \
  --build-cache \
  --parallel \
  --daemon \
  -Dorg.gradle.jvmargs="-Xmx2g -XX:+UseG1GC" \
  >"$GRADLE_LOG" 2>&1
GRADLE_EXIT=$?
set -e
stop_spin
cd ..

if [ "$GRADLE_EXIT" -ne 0 ]; then
  printf "\n${RED}  Build output:${R}\n\n"
  grep -Ev "^(w: |[[:space:]]*$)" "$GRADLE_LOG" | head -80 || true
  rm -f "$GRADLE_LOG"
  die "Gradle build failed"
fi
rm -f "$GRADLE_LOG"

# ── 5. Done ────────────────────────────────────────────────────────────────────
APK="android/app/build/outputs/apk/release/app-release.apk"
[ -f "$APK" ] || die "APK not found at expected path"

SIZE=$(du -h "$APK" | cut -f1)
TIME=$(elapsed)

printf "\n${B}${GRN}  ✓  Build complete${R}  ${D}(%s · %s)${R}\n" "$TIME" "$SIZE"
printf "     ${D}%s${R}\n" "$(pwd)/$APK"
printf "\n     ${D}Install on device:${R}  ${B}adb install %s${R}\n\n" "$APK"
