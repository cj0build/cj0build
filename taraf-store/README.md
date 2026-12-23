# Taraf Store — ترف الخيوط الذهبية

A small Arabic-first / English flooring catalogue, quote basket, installable web app and Android preview. No runtime JavaScript dependencies, accounts, payment provider or paid database.

Website: https://taraf-golden-threads.onrender.com

## What works
- Responsive RTL/LTR storefront using the supplied Taraf mark and cropped company catalogue imagery.
- Eight product ranges, category filters, Arabic-normalized search, favourites and product-detail dialogs.
- Adjustable floor-area calculator and saved quote basket. No fabricated prices, stock, ratings or discounts.
- Customer-reviewed WhatsApp quotation draft to +966552997869. The customer must send the message in WhatsApp; opening the draft is NOT a submitted order.
- Optional name, city and project notes are not persisted by the store. Language, favourites and basket are saved locally.
- PWA manifest, offline shell and versioned cache. Installation availability depends on the browser.
- Lightweight Java Android wrapper with HTTPS-only store navigation, safe contact links and a packaged offline fallback under the same store origin. No native JavaScript bridge, file access, camera, location or storage permissions.

## Run locally
Requires Node 22+.

```sh
npm test
npm run build
npm start
```
Open http://localhost:4173. Production PWA registration requires HTTPS. Source lives in `public/`, publish `dist/`.

## Content management
Edit `public/catalogue.mjs` for ranges, images and business contacts; edit `public/app.mjs` for bilingual interface copy and `public/styles.css` for styling. Commit app changes to `taraf-store-app` in the `taraf-store` folder. Until the direct Render Git-provider connection below is authorized, deploy the latest commit manually. Native wrappers load the deployed website on launch; rebuilding an APK is needed for native code changes and a refreshed packaged offline copy.

The first release is a quotation catalogue, not a payment-enabled stock-management system. Confirm real SKUs, prices, VAT treatment, lead times, fulfillment, returns and payment-provider requirements before adding checkout. Range photos and decorative material swatches are inspiration, not an assertion of available variants. The room-colour study is illustrative, not AR or a measured floor preview.

## Android build and installation
Requires JDK 17+, Android platform 36 and build-tools 36.0.0. The GitHub Actions Ubuntu runner includes the SDK; the workflow verifies this.

```sh
mkdir -p android/build/test
javac -d android/build/test android/app/src/main/java/com/taraf/store/UrlPolicy.java android/test/UrlPolicyTest.java
java -cp android/build/test UrlPolicyTest
STORE_URL=https://taraf-golden-threads.onrender.com bash tools/build-android.sh
```
Output: `public/downloads/taraf-store-preview.apk` and its SHA-256 file. Android 8+ with an up-to-date Android System WebView is required. The app is an explicitly labelled sideload preview, not a Google Play release. Package ID `com.taraf.store`, version `1.0-preview`.

Open the APK on your Android device and permit installation from that browser or file manager only when Android requests it. Keep Play Protect enabled. This build has been compiled and signature-verified, but has not been installed or acceptance-tested on a physical phone or emulator.

The preview keystore is generated only inside each build job and is not cached, committed or published. A later preview build may require uninstalling the old preview because its signing key changes. Production release signing, long-term key custody and Play Store publication are not configured. Do not commit or distribute keystores.

Offline fallback never bypasses TLS validation: failed online navigation loads only allowlisted packaged assets. A Retry banner returns to the live site. Native uses its own fallback rather than the browser service worker; browser PWA uses the service worker. Android device/emulator acceptance is separate from compilation and unit checks.

## Deployment and automatic-sync status
Dedicated public repository branch: `cj0build/cj0build`, `taraf-store-app`; app folder `taraf-store`. Main and other app branches remain unchanged. The abandoned private `cj` setup is not the deployment source.

Render service: `taraf-golden-threads` (`srv-dclnat3l550s73ba7chg`).
Root directory: `taraf-store`.
Build command: `node --test test/*.test.mjs && node tools/build.mjs`.
Publish directory: `dist`.

The site is deployed from the public repository URL. Although its API configuration reports autoDeploy=yes, later commits did not trigger deployments during verification. Automatic GitHub-to-Render synchronization is NOT complete. Render documents that public-repository-URL services require manual deployment until a Git provider is connected: https://render.com/docs/deploys

Owner action: open https://dashboard.render.com/u/settings#account-security, then Git Deployment Credentials > Add credential > GitHub. Authorize the Render app for `cj0build/cj0build`, and select those Git credentials in the Taraf service settings. Keep branch `taraf-store-app`, root `taraf-store` and Auto-Deploy `On Commit`. Verify by making a harmless change inside `taraf-store` and checking that a new Render deployment appears. Do not assume the connection is complete merely because the setting says On Commit. Official guide: https://render.com/docs/git-provider

Until then use the service dashboard's Manual Deploy > Deploy latest commit. The included `render.yaml` records equivalent configuration; it is not a claim that a Blueprint has been applied. No paid database or web-service instance is needed. Render bandwidth/build quotas and GitHub Actions included usage limits still apply.

## Verification
- `test/core.test.mjs`: 13 business-logic checks.
- `android/test/UrlPolicyTest.java`: 18 URL and offline-asset allowlist assertions.
- `docs/verification/android-build.txt`: successful SDK compilation, APK signature checks and package metadata.
- `docs/verification/ui-results.json`: 13 local Chromium fixture checks. Fixture rendering substitutes in-memory storage and data-URI assets; these are not live-network tests.
- `.github/workflows/taraf-live-qa.yml` at repository root: separate Chrome checks against the real Render HTTPS site, including persistent storage, responsive layouts, a genuine offline PWA reload and APK download/checksum. Its artifacts contain screenshots and, on success, `live-qa.json`. Inspect the actual run result rather than assuming the workflow passed.
- The WhatsApp test intercepts the outgoing draft URL. It does not send a message or confirm business receipt. No real order or payment is created.

## Asset and content provenance
The original mark comes from the supplied `Logo Taraf 1.pdf`. The three photographs are compressed crops of the supplied `ملف1.pdf` (office p9, hotel p10, heritage p1). The brand names and contact details derive from the provided catalogue and brochure. Product ranges derive from catalogue p9–10 and the brochure (parquet, vinyl, mosque). Original documents contain conflicting printed color values and a stray other-brand mention: this implementation uses the actual supplied artwork and Taraf name, not those conflicting lines. `RDX Shift` is interaction inspiration only; none of its code, branding or product assets is included. User-provided artwork is not licensed for unrelated reuse.
