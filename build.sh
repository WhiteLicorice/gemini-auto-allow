#!/usr/bin/env sh
# Build the unpacked extension into dist/ (chrome://extensions → Load unpacked → dist).
set -eu

root=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
out="$root/dist"

rm -rf "$out"
mkdir -p "$out"

for file in manifest.json background.js content.js; do
  cp "$root/$file" "$out/$file"
done

echo "Built unpacked extension in dist/"
