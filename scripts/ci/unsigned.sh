#!/usr/bin/env bash
# Run only in a clean public checkout with the native libraries prepared.
set -euo pipefail
source "$(dirname "$0")/../env.sh"
cd "$HARLGRAM_ROOT"
if [[ -e config/telegram.local.json || -e build-profile.json5 || -e entry/build ]]; then
  fail 'Use a fresh checkout without local credentials, signing configuration or build outputs.'
fi
cp build-profile.example.json5 build-profile.json5
trap 'rm -f build-profile.json5' EXIT
ohpm install
./scripts/configure-telegram.sh unsigned
"$HVIGOR_BIN" --mode module -p product=default -p module=entry@default -p buildMode=release assembleHap --no-daemon
output=entry/build/default/outputs/default
hap="$output/entry-default-unsigned.hap"
if [[ ! -f "$hap" || -e "$output/entry-default-signed.hap" ]]; then
  fail 'Expected a single unsigned entry HAP.'
fi
python3 scripts/ci/verify-hap.py --hap "$hap" --native-sdk "$DEVECO_SDK_HOME/default/openharmony/native"
mkdir -p artifacts/unsigned
cp "$hap" artifacts/unsigned/Harlgram-arm64-unsigned.hap
cd artifacts/unsigned
shasum -a 256 Harlgram-arm64-unsigned.hap > SHA256SUMS
shasum -a 256 -c SHA256SUMS
