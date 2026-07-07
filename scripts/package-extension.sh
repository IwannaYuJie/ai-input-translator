#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
EXTENSION_DIR="$ROOT_DIR/extension"
DIST_DIR="$ROOT_DIR/dist"

if [ ! -f "$EXTENSION_DIR/manifest.json" ]; then
  echo "Missing extension/manifest.json" >&2
  exit 1
fi

VERSION="$(
  node -e "const fs = require('fs'); const manifest = JSON.parse(fs.readFileSync(process.argv[1], 'utf8')); process.stdout.write(manifest.version || '0.0.0');" \
    "$EXTENSION_DIR/manifest.json"
)"

PACKAGE_NAME="ai-input-translator-v${VERSION}.zip"
PACKAGE_PATH="$DIST_DIR/$PACKAGE_NAME"

mkdir -p "$DIST_DIR"
rm -f "$PACKAGE_PATH"

(
  cd "$EXTENSION_DIR"
  zip -qr "$PACKAGE_PATH" . -x "*.DS_Store" "__MACOSX/*"
)

echo "Created $PACKAGE_PATH"
