#!/usr/bin/env bash
set -euo pipefail
SDK="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-/usr/local/lib/android/sdk}}"
TOOLS="$SDK/build-tools/35.0.0"; PLATFORM="$SDK/platforms/android-35/android.jar"
if [[ ! -f "$PLATFORM" || ! -x "$TOOLS/aapt2" ]]; then echo 'Android SDK platform 35 and build-tools 35.0.0 are required.' >&2; exit 1; fi
[[ -f dist/index.html ]] || npm run build
mkdir -p build/classes build/dex output
rm -f build/resources.zip build/unsigned.apk build/aligned.apk output/JAM-FIT-preview.apk
"$TOOLS/aapt2" compile --dir android/res -o build/resources.zip
"$TOOLS/aapt2" link -o build/unsigned.apk -I "$PLATFORM" --manifest android/AndroidManifest.xml -R build/resources.zip -A dist --min-sdk-version 26 --target-sdk-version 35 --auto-add-overlay
javac -source 8 -target 8 -bootclasspath "$PLATFORM" -d build/classes $(find android/src -name '*.java')
jar cf build/classes.jar -C build/classes .
"$TOOLS/d8" --lib "$PLATFORM" --min-api 26 --output build/dex build/classes.jar
zip -q -j build/unsigned.apk build/dex/classes.dex
"$TOOLS/zipalign" -p -f 4 build/unsigned.apk build/aligned.apk
if [[ -n "${SIGNING_KEYSTORE:-}" ]]; then KEYSTORE="$SIGNING_KEYSTORE"; ALIAS="${SIGNING_ALIAS:?Set SIGNING_ALIAS}"; PASSWORD="${SIGNING_PASSWORD:?Set SIGNING_PASSWORD}";
else KEYSTORE=build/preview.jks; ALIAS=jamfit-preview; PASSWORD=android; if [[ ! -f "$KEYSTORE" ]]; then keytool -genkeypair -keystore "$KEYSTORE" -storepass "$PASSWORD" -keypass "$PASSWORD" -alias "$ALIAS" -keyalg RSA -keysize 2048 -validity 3650 -dname 'CN=JAM FIT Preview' >/dev/null 2>&1; fi; fi
export JAM_SIGN_PASS="$PASSWORD"
"$TOOLS/apksigner" sign --ks "$KEYSTORE" --ks-key-alias "$ALIAS" --ks-pass env:JAM_SIGN_PASS --key-pass env:JAM_SIGN_PASS --out output/JAM-FIT-preview.apk build/aligned.apk
"$TOOLS/apksigner" verify --verbose output/JAM-FIT-preview.apk
"$TOOLS/aapt2" dump badging output/JAM-FIT-preview.apk > output/badging.txt
head -12 output/badging.txt
sha256sum output/JAM-FIT-preview.apk > output/SHA256SUMS.txt
