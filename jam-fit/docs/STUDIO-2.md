# JAM FIT Studio 2.0

Live website: https://jam-fit.onrender.com
Source: https://github.com/cj0build/cj0build/tree/jam-fit-app/jam-fit

## What changed
- Graphite/red UI with curved cards, floating mobile navigation and English/Arabic layouts.
- Seven original illustrated exercise guides with equipment, three selectable poses, pause, a keyboard-operable movement slider, and half-speed playback.
- Normal animation targets 60 FPS; actual cadence depends on the browser/device. GIF loops are 25 FPS. Illustrations are simplified teaching aids, not camera-based or clinical form assessments.
- Twelve existing source-listed food options remain; no chicken/egg presets, no invented nutritional values or medical endorsements.
- Existing v1 JSON backups and local-storage schema remain supported. No personal records are uploaded to GitHub or Render.

## Use on your phone
Open the live website in Chrome, then choose Install app / Add to Home screen. Once loaded and cached it supports offline use. After a website update, close old app tabs/windows and reopen; updates do not interrupt an active workout.

## Android preview migration
The original preview used an ephemeral signing key that is not available in this workspace. Studio uses application ID `com.jamtech.fit.studio`, so it can be installed alongside the original `com.jamtech.fit` app instead of requiring its removal. This preserves the old app's records. To transfer progress: export/copy the backup in the original app's Settings, then restore it in Studio. Keep the old app until the imported records are checked.
This is a test-signed preview, not a Play Store release. A stable private release-signing key is required for future in-place signed releases. No key is included in this repository. Device installation has not been physically tested.

## Publishing and privacy
Render service `jam-fit` deploys `jam-fit-app`, root `jam-fit`, command `npm test && npm run build`, output `dist`. Auto-deploy is configured for commits, but the Studio bot-authored source commit did not trigger a deployment during verification. An explicit deployment of source revision `24e8f52d9717e87b17c37df6a4c2cbe71c7ad90f` was confirmed live on 2026-12-21. Automatic publishing therefore must not be assumed proven; check the Render deployment status after future source updates.
Personal logs are local to each browser/app and do not sync between devices. No database or paid web-service instance was created for this app. Render workspace bandwidth/build quotas still apply.

## Sources
- Home strength basics: https://www.nhs.uk/live-well/exercise/strength-exercises/
- Existing food references: https://altayebaat.com/allowed (original list reviewed 2026-12-16; not expanded in this upgrade)
- Unofficial-site disclaimer: https://altayebaat.com/faq
- Render static hosting: https://render.com/docs/static-sites

## Verification
Release verification passed 27 unit tests and 13 HTTP-browser checks, including controls, Arabic layout, persistent records, GIF loading and offline reopening. The Android build and signing verification succeeded. Artifact and APK SHA-256 values were checked after download. This is not a physical-device test or a guaranteed frame-rate measurement.
Run `npm test`, `npm run build`, `python tests/browser_test.py` with Chromium installed. `--inline` additionally exercises simulated storage-denial recovery, but does not substitute for HTTP persistence/offline tests. `scripts/generate-media.py` regenerates original GIF assets. `scripts/build-apk.sh` builds/verifies the Android APK using SDK platform/build tools 35.
