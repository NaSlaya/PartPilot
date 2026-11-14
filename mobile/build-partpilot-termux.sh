#!/data/data/com.termux/files/usr/bin/bash
set -Eeuo pipefail

REPO="NaSlaya/PartPilot"
WORKFLOW="android-termux-build.yml"
OUT="$HOME/PartPilot-builds"
mkdir -p "$OUT"

echo "======================================"
echo "       PARTPILOT ANDROID BUILDER"
echo "======================================"
echo

if ! command -v pkg >/dev/null 2>&1; then
  echo "This script must be run inside Termux."
  exit 1
fi

echo "[1/5] Installing Termux tools..."
pkg update -y
pkg install -y git gh jq curl

if ! command -v gh >/dev/null 2>&1; then
  echo "GitHub CLI could not be installed."
  exit 1
fi

if ! gh auth status >/dev/null 2>&1; then
  echo
  echo "Sign in to the GitHub account that has access to NaSlaya/PartPilot."
  gh auth login
fi

echo
echo "[2/5] Checking GitHub access..."
gh repo view "$REPO" >/dev/null

echo
echo "[3/5] Starting the Android build on GitHub Actions..."
BEFORE="$(gh run list --repo "$REPO" --workflow "$WORKFLOW" --limit 1 --json databaseId --jq '.[0].databaseId // empty' 2>/dev/null || true)"
gh workflow run "$WORKFLOW" --repo "$REPO" --ref main

RUN_ID=""
for attempt in $(seq 1 30); do
  LATEST="$(gh run list --repo "$REPO" --workflow "$WORKFLOW" --limit 1 --json databaseId --jq '.[0].databaseId // empty' 2>/dev/null || true)"
  if [ -n "$LATEST" ] && [ "$LATEST" != "$BEFORE" ]; then
    RUN_ID="$LATEST"
    break
  fi
  sleep 3
done

if [ -z "$RUN_ID" ]; then
  echo "Could not find the new GitHub Actions run."
  echo "Check: https://github.com/$REPO/actions"
  exit 1
fi

echo "Build run: $RUN_ID"
echo "Live status: https://github.com/$REPO/actions/runs/$RUN_ID"

echo
echo "[4/5] Waiting for GitHub to compile the APK..."
while true; do
  STATUS_JSON="$(gh run view "$RUN_ID" --repo "$REPO" --json status,conclusion,url)"
  STATUS="$(printf '%s' "$STATUS_JSON" | jq -r '.status')"
  CONCLUSION="$(printf '%s' "$STATUS_JSON" | jq -r '.conclusion // empty')"
  printf "Status: %s" "$STATUS"
  [ -z "$CONCLUSION" ] || printf " (%s)" "$CONCLUSION"
  printf "\n"
  if [ "$STATUS" = "completed" ]; then
    if [ "$CONCLUSION" != "success" ]; then
      echo "The build failed. Open the run log:"
      echo "https://github.com/$REPO/actions/runs/$RUN_ID"
      exit 1
    fi
    break
  fi
  sleep 15
done

echo
echo "[5/5] Downloading the APK..."
DEST="$OUT/$RUN_ID"
mkdir -p "$DEST"
gh run download "$RUN_ID" --repo "$REPO" --name partpilot-android-debug --dir "$DEST"

APK="$(find "$DEST" -type f -name 'app-debug.apk' -print -quit)"
if [ -z "$APK" ]; then
  echo "Build succeeded, but app-debug.apk was not found in the downloaded artifact."
  echo "Files downloaded to: $DEST"
  exit 1
fi

cp "$APK" "$DEST/PartPilot.apk"
echo
echo "======================================"
echo "BUILD COMPLETE"
echo "APK: $DEST/PartPilot.apk"
echo "======================================"

if [ -d "$HOME/storage/downloads" ]; then
  cp "$DEST/PartPilot.apk" "$HOME/storage/downloads/PartPilot.apk"
  echo "Copied to Android Downloads: ~/storage/downloads/PartPilot.apk"
else
  echo "To copy into Android Downloads, first run: termux-setup-storage"
fi

echo
echo "The APK is a debug/testing build, not a Google Play release."
