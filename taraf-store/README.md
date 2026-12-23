# Taraf Store — ترف الخيوط الذهبية

A small Arabic-first / English flooring catalogue, quote basket, installable web app and Android preview. No runtime JavaScript dependencies, accounts, payment provider or paid database.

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
Edit `public/catalogue.mjs` for ranges, images and business contacts; edit `public/app.mjs` for bilingual interface copy and `public/styles.css` for styling. A push to the Render-connected `taraf-store` branch redeploys the website. Native wrappers load that website on launch; rebuilding an APK is needed for native code changes and a refreshed packaged offline copy.

The first release is a quotation catalogue, not a payment-enabled stock-management system. Confirm real SKUs, prices, VAT treatment, lead times, fulfillment, returns and payment-provider requirements before adding checkout. Range photos and decorative material swatches are inspiration, not an assertion of available variants.

## Android build
Requires JDK 17+, Android platform 36 and build-tools 36.0.0. The GitHub Actions Ubuntu runner includes the SDK; the workflow verifies this.

```sh
mkdir -p android/build/test
javac -d android/build/test android/app/src/main/java/com/taraf/store/UrlPolicy.java android/test/UrlPolicyTest.java
java -cp android/build/test UrlPolicyTest
STORE_URL=https://YOUR-SERVICE.onrender.com bash tools/build-android.sh
```
Output: `public/downloads/taraf-store-preview.apk` and its SHA-256 file. Android 8+ with an up-to-date Android System WebView is required. The app is an explicitly labelled sideload preview, not a Google Play release. Package ID `com.taraf.store`, version `1.0-preview`.

The preview keystore is generated only inside each build job and is not cached, committed or published. A later preview build may require uninstalling the old preview because its signing key changes. Production release signing, long-term key custody and Play Store publication are not configured. Do not commit or distribute keystores.

Offline fallback never bypasses TLS validation: failed online navigation loads only allowlisted packaged assets. A Retry banner returns to the live site. Native uses its own fallback rather than the browser service worker; browser PWA uses the service worker. Android device/emulator acceptance is separate from compilation and unit checks.

## Deployment
Dedicated public repository branch: `cj0build/cj0build`, `taraf-store-app`; app folder `taraf-store`. Main and other app branches remain unchanged.
Render static site build command: `node --test test/*.test.mjs && node tools/build.mjs`.
Publish directory: `dist`.
The included `render.yaml` records equivalent configuration; it is not a claim that a Blueprint has been applied. Do not configure paid services to deploy this version. Render bandwidth/build quotas and GitHub Actions included-minute/storage limits still apply.

## Verification
- `test/core.test.mjs`: 13 business-logic checks.
- `android/test/UrlPolicyTest.java`: 18 URL and offline-asset allowlist assertions.
- `docs/verification/ui-results.json`: 13 local Chromium fixture checks, including 320–1440px overflow, bilingual layout, basket restoration and dialog behavior.
- Browser fixture rendering substitutes in-memory storage and data-URI assets because direct browser navigation was restricted in the authoring runtime. It does not certify service-worker lifecycle, remote HTTP behavior, actual WhatsApp delivery, or physical Android behavior.

## Asset and content provenance
The original mark comes from the supplied `Logo Taraf 1.pdf`. The three photographs are compressed crops of the supplied `ملف1.pdf` (office p9, hotel p10, heritage p1). The brand names and contact details derive from the provided catalogue and brochure. Product ranges derive from catalogue p9–10 and the brochure (parquet, vinyl, mosque). Original documents contain conflicting printed color values and a stray other-brand mention: this implementation uses the actual supplied artwork and Taraf name, not those conflicting lines. `RDX Shift` is interaction inspiration only; none of its code, branding or product assets is included. User-provided artwork is not licensed for unrelated reuse.
