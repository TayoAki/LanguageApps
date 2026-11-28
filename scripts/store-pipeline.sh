#!/usr/bin/env bash
# Web export → QA click-through → hi-res captures → App Store screenshots, for one app.
#   scripts/store-pipeline.sh korean            (work files go to $OUT, default /tmp/langapps)
# Review screenshots land in $OUT/<app>/qa; store images in apps/<app>/store/screenshots/.
set -euo pipefail
APP="$1"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WORK="${OUT:-/tmp/langapps}/$APP"
rm -rf "$WORK"
mkdir -p "$WORK"

echo "▸ exporting $APP for web"
(cd "$ROOT/apps/$APP" && CI=1 npx expo export --platform web --output-dir "$WORK/web" > "$WORK/export.log" 2>&1) || {
  tail -30 "$WORK/export.log"
  exit 1
}

echo "▸ QA click-through"
node "$ROOT/scripts/qa-web.cjs" "$WORK/web" "$WORK/qa"

echo "▸ hi-res captures"
node "$ROOT/scripts/qa-web.cjs" "$WORK/web" "$WORK/raw" --scale=3 --viewport=430x932 > "$WORK/raw.log" 2>&1 || {
  tail -20 "$WORK/raw.log"
  exit 1
}

if [ -f "$ROOT/apps/$APP/store/screenshots.json" ]; then
  echo "▸ App Store screenshots"
  rm -rf "$ROOT/apps/$APP/store/screenshots"
  node "$ROOT/scripts/store-shots.cjs" "$WORK/raw" "$ROOT/apps/$APP/store/screenshots" "$ROOT/apps/$APP/store/screenshots.json"
fi
echo "✔ $APP done → $WORK/qa"
