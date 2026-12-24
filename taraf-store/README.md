# Taraf Store — ترف الخيوط الذهبية

A lightweight Arabic-first / English flooring catalogue, quotation basket, installable website and Android preview. No runtime JavaScript dependencies, account system, payment provider or paid database.

## Open and download
- Live website: https://taraf-golden-threads.onrender.com/
- Published preview release: https://github.com/cj0build/cj0build/releases/tag/taraf-v1.1.0-preview
- Android APK: https://github.com/cj0build/cj0build/releases/download/taraf-v1.1.0-preview/Taraf-Store-Preview.apk
- Versioned source ZIP: https://github.com/cj0build/cj0build/releases/download/taraf-v1.1.0-preview/Taraf-Store-Source.zip
- Release verification: https://github.com/cj0build/cj0build/actions/runs/51626769819
- Live deployment verification: https://github.com/cj0build/cj0build/actions/runs/51627058918

Website version: **1.1.0**. Preserved Android shell: **1.0-preview**, versionCode 1, package `com.taraf.store`, Android 8+.

## Features
Responsive green/gold RTL/LTR storefront with the supplied brand mark and catalogue photographs. Eight product ranges, category filters, Arabic-normalized search, favourites, details, area calculator and a saved quotation basket. Compare up to three ranges across filters and share a specific collection with a language-aware link. Bilingual downloads/help and keyboard-accessible dialogs are included.

The quotation message opens WhatsApp for the customer to review and send. Opening a draft is not a submitted order. No prices, stock, ratings or discounts are invented. Optional name, city and notes are not persisted; language, favourites and the basket stay on the device. Comparison is session-only. Share links exclude form details.

The website has a versioned offline cache. The original APK loads the enhanced live website online but retains its original bundled offline edition. The Android wrapper restricts navigation, disallows mixed/file access and has no JavaScript-native bridge, camera, location or storage permission. Its original GitHub-navigation limitation is respected by showing a same-origin download link inside the wrapper.

## Run locally
Node 22+:
```sh
npm test
npm run build
npm start
```
Open http://localhost:4173. Source is in `public/`; deployment output is `dist/`. The production app registers its service worker over HTTPS.

Edit `public/catalogue.mjs` for products and business contacts, `public/app.mjs` for the original interface, and `public/experience.mjs` for comparison, sharing and help. Edit `public/release.mjs` for deliberate future release versions and verified binary metadata. The room-colour study is illustrative, not AR. Product pictures and swatches do not confirm available variants.

## Publishing and verification
`.github/workflows/taraf-release.yml` checks 25 JavaScript tests, 18 Android URL-policy assertions, the static build, APK size/hash, signing certificate and 20 Chrome journeys. Only `taraf-store-app` can publish; `taraf-release-review` verifies without publishing. Existing release assets are not overwritten. Publishing is followed by a download and byte-for-byte comparison.

`.github/workflows/taraf-deploy-check.yml` checks that the actual Render enhancement and release metadata match the checked-out source, runs the 20 browser journeys against HTTPS including real offline reload, and verifies the public GitHub APK download without authentication. It fails rather than silently declaring stale content synchronized. The older `taraf-live-qa.yml` retains the original 14 live checks.

Browser verification is not physical Android testing. No WhatsApp message, order or payment is sent during tests. Reports and screenshots are saved as GitHub Actions artifacts; the versioned release includes source, checksums and verification files.

## Android rebuild safety
The published APK is **140,684 bytes**, SHA-256:
```
31778581dba4f5184b888dc2b2f80a32335b369cdc1e0aa45a2295828ed87fee
```
It is deliberately unchanged. Its v2/v3 signature is valid, but no physical-device or emulator installation test has been performed. This is a sideloading prerelease, not a Google Play production app. Keep Play Protect enabled.

**The builder no longer generates signing keys.** A persistent private keystore, password, key password and alias must be supplied securely. GitHub Actions secret names: `TARAF_KEYSTORE_BASE64`, `TARAF_KEYSTORE_PASSWORD`, `TARAF_KEY_PASSWORD`, `TARAF_KEY_ALIAS`. These secrets have not been provisioned by this release. Never commit or distribute private keystores.

The original preview used an ephemeral runner signing key; recovery has not been established. A new key must not be claimed to support in-place upgrades of existing installations. The manual Android workflow produces only a candidate artifact, never an automatic published replacement. Before another native release, resolve key custody and upgrade compatibility, increment versionCode, refresh the packaged assets/allowlist, and perform device testing.

Local native builds additionally require JDK 17+, Android platform 36 and build-tools 36.0.0. Set `TARAF_SIGNING_KEYSTORE` to the private keystore path and supply the password/alias variables securely, then run `bash tools/build-android.sh`. The script stops if they are missing.

## Deployment and automatic-sync status
Repository: `cj0build/cj0build`; branch: `taraf-store-app`; project folder: `taraf-store`. Unrelated branches and projects are untouched.

Render service: `taraf-golden-threads` / `srv-dclnat3l550s73ba7chg`. Build: `node --test test/*.test.mjs && node tools/build.mjs`. Publish: `dist`. Dashboard: https://dashboard.render.com/static/srv-dclnat3l550s73ba7chg

**Current site deployment is manually synchronized. Automatic future GitHub-to-Render deployment remains unverified/incomplete:** despite `autoDeploy=yes`, the tested push did not start a Render deploy. The deployment was explicitly triggered instead. A flag is not proof of an authorized working webhook.

Connect GitHub under Render Account Settings > Git Deployment Credentials, authorize `cj0build/cj0build`, and select those Git credentials in the existing service. Keep branch `taraf-store-app`, root `taraf-store` and On Commit. Verify with a new change inside `taraf-store` and an automatically triggered deployment. Until that connection works, use Manual Deploy > Deploy latest commit. Account settings: https://dashboard.render.com/u/settings#account-security

No paid server or database was added. Render/GitHub included usage quotas still apply. `render.yaml` records equivalent configuration, not an applied Blueprint.

## Remaining production requirements
See [release readiness](docs/RELEASE_READINESS.md): managed native signing and device testing, approved SKUs/prices/availability, delivery/returns and payment-provider setup before paid checkout, optional custom-domain DNS and Google Play publication. None of these is invented or silently enabled.

## Asset provenance
The mark derives from supplied `Logo Taraf 1.pdf`. Office, hotel and heritage photos are compressed crops of the supplied `ملف1.pdf` pages 9, 10 and 1. Contact details and ranges derive from the company catalogue/brochchure. The implementation uses the actual Taraf artwork rather than conflicting printed colour codes or stray other-brand copy in the originals. RDX Shift is interaction inspiration only; its code, branding and assets are not included. User-provided artwork is not licensed for unrelated reuse.
