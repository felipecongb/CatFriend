#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p .build/cache dist
node scripts/art.mjs
node scripts/positions.mjs
app="dist/CatFriend.app"
mkdir -p "$app/Contents/MacOS" "$app/Contents/Resources/app"
cp native/mac/Info.plist "$app/Contents/"
cp -R app/ "$app/Contents/Resources/app/"
cp LICENSE "$app/Contents/Resources/LICENSE.txt"
cp .build/CatFriend.icns "$app/Contents/Resources/CatFriend.icns"
for cpu in arm64 x86_64; do
  swiftc -swift-version 5 -O -module-cache-path "$PWD/.build/cache" -target "$cpu-apple-macos13.0" -o ".build/catfriend-$cpu" native/mac/main.swift
done
lipo -create .build/catfriend-arm64 .build/catfriend-x86_64 -output "$app/Contents/MacOS/CatFriend"
codesign --force --sign - "$app"
codesign --verify --strict --verbose "$app"
ditto -c -k --keepParent "$app" dist/CatFriend-macOS.zip
