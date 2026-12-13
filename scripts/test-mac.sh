#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
app=".build/Smoke.app"
mkdir -p "$app/Contents/MacOS" "$app/Contents/Resources/app" .build/cache
sed 's/com.aeres.little/com.aeres.little.smoketest/' native/mac/Info.plist > "$app/Contents/Info.plist"
cp -R app/ "$app/Contents/Resources/app/"
cat native/mac/main.swift tests/NativeSmoke.swift > .build/test.swift
swiftc -D SMOKE -swift-version 5 -module-cache-path "$PWD/.build/cache" -o "$app/Contents/MacOS/Little" .build/test.swift
codesign --force --sign - "$app"
python3 -c 'import subprocess,sys; sys.exit(subprocess.run([sys.argv[1]],timeout=18).returncode)' "$app/Contents/MacOS/Little"
