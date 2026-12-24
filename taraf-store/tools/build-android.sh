#!/usr/bin/env bash
# Dependency-free Android SDK build. Never commit signing keys.
set -euo pipefail
cd "$(dirname "$0")/.."
# An existing private key is mandatory. Never silently create an incompatible signing identity.
KS="${TARAF_SIGNING_KEYSTORE:-${TARAF_PREVIEW_KEYSTORE:-}}"
if [[ -z "$KS" || ! -f "$KS" ]]; then
  echo 'An existing signing keystore is required. The published preview key must not be silently replaced.' >&2
  exit 2
fi
: "${TARAF_KEYSTORE_PASSWORD:?Set TARAF_KEYSTORE_PASSWORD securely}"
: "${TARAF_KEY_PASSWORD:?Set TARAF_KEY_PASSWORD securely}"
: "${TARAF_KEY_ALIAS:?Set TARAF_KEY_ALIAS securely}"
SDK="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
if [[ -z "$SDK" || ! -f "$SDK/platforms/android-36/android.jar" ]]; then
  echo 'Android SDK platform 36 is required. Set ANDROID_HOME.' >&2; exit 2
fi
BT="$SDK/build-tools/36.0.0"
[[ -x "$BT/aapt2" ]] || { echo 'Android build-tools 36.0.0 is required.' >&2; exit 2; }
if [[ -n "${STORE_URL:-}" ]]; then
  STORE_URL="$STORE_URL" python3 - <<'PY'
import os,urllib.parse,xml.etree.ElementTree as E
u=os.environ['STORE_URL'].rstrip('/')
p=urllib.parse.urlsplit(u)
assert p.scheme=='https' and p.hostname and not p.username and not p.password and p.path in ('','/') and not p.query and not p.fragment and p.port in (None,443), 'STORE_URL must be a plain HTTPS origin'
f='android/app/src/main/res/values/strings.xml'
t=E.parse(f)
t.find("./string[@name='store_origin']").text=u
t.write(f,encoding='utf-8',xml_declaration=True)
PY
fi
node tools/build.mjs
B="$PWD/android/build/package"
rm -rf "$B";mkdir -p "$B"/{compiled,generated,classes,dex,assets/web}
cp -a dist/. "$B/assets/web/"
# Do not recursively bundle a previous APK inside its own offline website.
rm -rf "$B/assets/web/downloads"
"$BT/aapt2" compile --dir android/app/src/main/res -o "$B/resources.zip"
"$BT/aapt2" link -o "$B/base.apk" --manifest android/app/src/main/AndroidManifest.xml \
  -I "$SDK/platforms/android-36/android.jar" --java "$B/generated" -A "$B/assets" "$B/resources.zip"
find android/app/src/main/java "$B/generated" -name '*.java' > "$B/sources.txt"
# Compile Java 8 language features against JDK release symbols; D8 handles Android desugaring.
javac --release 8 -classpath "$SDK/platforms/android-36/android.jar" -d "$B/classes" @"$B/sources.txt"
jar cf "$B/classes.jar" -C "$B/classes" .
"$BT/d8" --lib "$SDK/platforms/android-36/android.jar" --min-api 26 --output "$B/dex" "$B/classes.jar"
cp "$B/base.apk" "$B/unsigned.apk"
(cd "$B/dex" && zip -q "$B/unsigned.apk" classes*.dex)
"$BT/zipalign" -f 4 "$B/unsigned.apk" "$B/aligned.apk"
mkdir -p public/downloads
"$BT/apksigner" sign --ks "$KS" --ks-pass env:TARAF_KEYSTORE_PASSWORD --key-pass env:TARAF_KEY_PASSWORD --ks-key-alias "$TARAF_KEY_ALIAS" \
  --out public/downloads/taraf-store-preview.apk "$B/aligned.apk"
"$BT/apksigner" verify --verbose --print-certs public/downloads/taraf-store-preview.apk | tee "$B/signature-verification.txt"
"$BT/aapt2" dump badging public/downloads/taraf-store-preview.apk | tee "$B/apk-metadata.txt"
sha256sum public/downloads/taraf-store-preview.apk | tee public/downloads/taraf-store-preview.apk.sha256
node tools/build.mjs
