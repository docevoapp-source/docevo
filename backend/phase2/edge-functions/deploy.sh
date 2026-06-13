#!/usr/bin/env bash
# ═══════════════════════════════════════════════════════════════
# Docevo Edge Functions — Remote Deploy Script
# ═══════════════════════════════════════════════════════════════
# Deploys all edge functions to your Supabase project.
#
# Usage:
#   ./deploy.sh                          # interactive — prompts for project ref
#   ./deploy.sh --ref <project-ref>      # non-interactive
#   ./deploy.sh --ref <ref> --secrets    # also set edge function secrets
#   ./deploy.sh --ref <ref> --only pull-changes,push-changes  # deploy specific functions
#
# Prerequisites:
#   1. Supabase CLI installed:  npm install -g supabase
#   2. Logged in:               supabase login
# ═══════════════════════════════════════════════════════════════
set -euo pipefail

# ── Paths ─────────────────────────────────────────────────────
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/../../.." && pwd)"
SUPABASE_DIR="$PROJECT_ROOT/supabase"

# ── All functions + JWT config ────────────────────────────────
# Functions that verify JWT (user-authenticated)
JWT_FUNCTIONS=(pull-changes push-changes claim-doc-number generate-share-link)
# Functions that skip JWT (use their own auth: webhook signature / API key)
NO_JWT_FUNCTIONS=(razorpay-webhook send-notification)

ALL_FUNCTIONS=("${JWT_FUNCTIONS[@]}" "${NO_JWT_FUNCTIONS[@]}")

# ── Parse args ────────────────────────────────────────────────
PROJECT_REF=""
SET_SECRETS=false
ONLY_FUNCTIONS=""

while [[ $# -gt 0 ]]; do
  case $1 in
    --ref)       PROJECT_REF="$2"; shift 2 ;;
    --secrets)   SET_SECRETS=true; shift ;;
    --only)      ONLY_FUNCTIONS="$2"; shift 2 ;;
    --help|-h)
      echo "Usage: ./deploy.sh [--ref <project-ref>] [--secrets] [--only fn1,fn2]"
      exit 0
      ;;
    *) echo "Unknown option: $1"; exit 1 ;;
  esac
done

# ── Preflight checks ─────────────────────────────────────────
echo "═══════════════════════════════════════════════"
echo " Docevo Edge Functions — Deploy"
echo "═══════════════════════════════════════════════"
echo ""

# Check supabase CLI
if ! command -v supabase &>/dev/null; then
  echo "✗ Supabase CLI not found."
  echo ""
  echo "  Install it with:"
  echo "    npm install -g supabase"
  echo ""
  exit 1
fi
echo "✓ Supabase CLI found: $(supabase --version 2>&1 | head -1)"

# Check login
if ! supabase projects list &>/dev/null 2>&1; then
  echo "✗ Not logged in. Run: supabase login"
  exit 1
fi
echo "✓ Logged in to Supabase"

# Get project ref
if [[ -z "$PROJECT_REF" ]]; then
  echo ""
  echo "Your Supabase projects:"
  supabase projects list 2>/dev/null || true
  echo ""
  read -rp "Enter project ref (from URL: https://<ref>.supabase.co): " PROJECT_REF
fi

if [[ -z "$PROJECT_REF" ]]; then
  echo "✗ Project ref is required"
  exit 1
fi
echo "✓ Project ref: $PROJECT_REF"

# ── Determine which functions to deploy ───────────────────────
DEPLOY_LIST=()
if [[ -n "$ONLY_FUNCTIONS" ]]; then
  IFS=',' read -ra DEPLOY_LIST <<< "$ONLY_FUNCTIONS"
else
  DEPLOY_LIST=("${ALL_FUNCTIONS[@]}")
fi

# ── Set up supabase/functions/ directory ──────────────────────
# Supabase CLI expects functions at supabase/functions/<name>/
# We symlink from our edge-functions/ source directory.

echo ""
echo "── Setting up project structure ──────────────"

# Initialize supabase config if needed
if [[ ! -f "$SUPABASE_DIR/config.toml" ]]; then
  echo "  Initializing supabase project..."
  cd "$PROJECT_ROOT"
  supabase init 2>/dev/null || true
fi

mkdir -p "$SUPABASE_DIR/functions"

# Link _shared utilities
if [[ -d "$SCRIPT_DIR/_shared" ]]; then
  ln -sfn "$SCRIPT_DIR/_shared" "$SUPABASE_DIR/functions/_shared"
  echo "  ✓ Linked _shared/"
fi

# Link each function
for fn in "${ALL_FUNCTIONS[@]}"; do
  if [[ -d "$SCRIPT_DIR/$fn" ]]; then
    ln -sfn "$SCRIPT_DIR/$fn" "$SUPABASE_DIR/functions/$fn"
    echo "  ✓ Linked $fn/"
  fi
done

# ── Deploy functions ──────────────────────────────────────────
echo ""
echo "── Deploying to $PROJECT_REF ─────────────────"

SUCCEEDED=0
FAILED=0

for fn in "${DEPLOY_LIST[@]}"; do
  # Check if this function needs JWT verification disabled
  NO_VERIFY=""
  for no_jwt_fn in "${NO_JWT_FUNCTIONS[@]}"; do
    if [[ "$fn" == "$no_jwt_fn" ]]; then
      NO_VERIFY="--no-verify-jwt"
      break
    fi
  done

  echo -n "  Deploying $fn..."
  if supabase functions deploy "$fn" --project-ref "$PROJECT_REF" $NO_VERIFY 2>&1; then
    echo " ✓"
    SUCCEEDED=$((SUCCEEDED + 1))
  else
    echo " ✗ FAILED"
    FAILED=$((FAILED + 1))
  fi
done

# ── Set secrets (optional) ────────────────────────────────────
if [[ "$SET_SECRETS" == true ]]; then
  echo ""
  echo "── Setting edge function secrets ───────────────"
  echo "  Enter values (leave blank to skip):"
  echo ""

  declare -A SECRETS=(
    [RAZORPAY_WEBHOOK_SECRET]="Razorpay webhook secret (Dashboard → Webhooks)"
    [RAZORPAY_PLAN_STARTER]="Razorpay plan ID for Starter tier"
    [RAZORPAY_PLAN_PRO]="Razorpay plan ID for Pro tier"
    [RAZORPAY_PLAN_BUSINESS]="Razorpay plan ID for Business tier"
    [RESEND_API_KEY]="Resend API key (resend.com/api-keys)"
    [SERVICE_API_KEY]="Service-to-service API key (any random string)"
    [PUBLIC_SHARE_URL]="Public share link base URL (e.g. https://share.docevo.app)"
  )

  SECRETS_TO_SET=""

  for key in RAZORPAY_WEBHOOK_SECRET RAZORPAY_PLAN_STARTER RAZORPAY_PLAN_PRO RAZORPAY_PLAN_BUSINESS RESEND_API_KEY SERVICE_API_KEY PUBLIC_SHARE_URL; do
    desc="${SECRETS[$key]}"
    read -rp "  $key ($desc): " value
    if [[ -n "$value" ]]; then
      SECRETS_TO_SET+="$key=$value "
    fi
  done

  if [[ -n "$SECRETS_TO_SET" ]]; then
    echo ""
    echo "  Setting secrets..."
    # shellcheck disable=SC2086
    supabase secrets set $SECRETS_TO_SET --project-ref "$PROJECT_REF"
    echo "  ✓ Secrets set"
  else
    echo "  Skipped (no values entered)"
  fi
fi

# ── Summary ───────────────────────────────────────────────────
echo ""
echo "═══════════════════════════════════════════════"
echo " Deploy complete"
echo "   ✓ Succeeded: $SUCCEEDED"
if [[ $FAILED -gt 0 ]]; then
echo "   ✗ Failed:    $FAILED"
fi
echo ""
echo " Functions are live at:"
echo "   https://$PROJECT_REF.supabase.co/functions/v1/<function-name>"
echo ""
echo " Test with:"
echo "   curl https://$PROJECT_REF.supabase.co/functions/v1/claim-doc-number \\"
echo "     -H 'Authorization: Bearer <jwt>' \\"
echo "     -H 'Content-Type: application/json' \\"
echo "     -d '{\"doc_type\": \"invoice\"}'"
echo "═══════════════════════════════════════════════"
