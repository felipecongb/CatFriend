#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
node scripts/art.mjs
node scripts/positions.mjs
mkdir -p dist .build
export DOTNET_CLI_HOME="$PWD/.build" NUGET_PACKAGES="$PWD/.build/nuget" DOTNET_CLI_TELEMETRY_OPTOUT=1 DOTNET_GENERATE_ASPNET_CERTIFICATE=false
if [ -x .build/dotnet/dotnet ]; then export PATH="$PWD/.build/dotnet:$PATH"; fi
out="$PWD/dist/Aeres Little Windows"
dotnet publish native/windows/Little.csproj -c Release -r win-x64 --self-contained -o "$out" "$@"
cp LICENSE "$out/LICENSE.txt"
cp "$NUGET_PACKAGES"/microsoft.web.webview2/1.0.4370.26/LICENSE.txt "$out/WebView2-LICENSE.txt"
cp "$NUGET_PACKAGES"/microsoft.web.webview2/1.0.4370.26/NOTICE.txt "$out/WebView2-NOTICE.txt"
cd dist
zip -q -r Aeres-Little-Windows.zip "Aeres Little Windows" -x '*.pdb' '*.DS_Store'
