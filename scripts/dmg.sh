#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
app="dist/CatFriend.app"
name="CatFriend.dmg"
dmgbuild="${DMGBUILD:-dmgbuild}"
if ! command -v "$dmgbuild" >/dev/null; then
  echo "Instale o dmgbuild conforme o README." >&2
  exit 1
fi
codesign --verify --strict "$app"
node scripts/dmg-art.mjs
"$dmgbuild" -s scripts/dmg.json "CatFriend" ".build/$name"
hdiutil verify ".build/$name"
(
  # Check the copy inside the DMG. Finder metadata can affect bundle signing.
  mnt="$(mktemp -d "$PWD/.build/volume.XXXXXX")"
  hdiutil attach -nobrowse -readonly -mountpoint "$mnt" ".build/$name" >/dev/null
  trap 'hdiutil detach "$mnt" >/dev/null' EXIT
  test "$(readlink "$mnt/Applications")" = "/Applications"
  codesign --verify --strict --verbose "$mnt/CatFriend.app"
  archs=$(lipo -archs "$mnt/CatFriend.app/Contents/MacOS/CatFriend")
  for cpu in arm64 x86_64; do
    grep -qw "$cpu" <<< "$archs"
  done
  diff -qr "$app" "$mnt/CatFriend.app"
)
mv ".build/$name" "dist/$name"
