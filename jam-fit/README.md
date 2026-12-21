# JAM FIT Studio 2.0

Live: https://jam-fit.onrender.com

See [Studio 2 release and migration notes](docs/STUDIO-2.md) for the redesigned guides, deployment, privacy, and side-by-side APK installation. The sections below describe the original foundation; Studio 2 notes take precedence.

# JAM FIT
A small, independent home-training companion with a curved red/black interface.

## Included
- English and Arabic, with right-to-left layout.
- Seven original movement diagrams: chair squat, wall push-up, backpack row, glute bridge, knee plank, easy shadowboxing and marching.
- Live display-refresh Canvas animations and 25 FPS GIF previews (the plank is an isometric hold).
- Two-set full-body sessions, rest timer, resumable sessions and self-reported workout minutes.
- Six earned achievements and XP; no fabricated starter activity.
- Twelve source-listed food references from https://altayebaat.com/allowed, with no chicken/egg presets; custom meal entries and removable logs.
- Local-only storage, JSON backup/restore, PWA offline caching and a minimal Android wrapper.

## Important distinctions
Food listings are a selected reference snapshot, not a full reproduction or medical endorsement of the الطيبات system. The source identifies itself as unofficial: https://altayebaat.com/faq. Some source frequency labels conflict with descriptions, so this app does not prescribe eating frequencies. The list was checked on 2026-12-16. No scraping or automatic clinical-content updates occur.

The routine is a simplified home adaptation, not Jake Gyllenhaal's exact training or a promise of comparable results. Get clinical advice for injuries, medical conditions, pregnancy or exercise restrictions. Stop if you have pain or feel unwell. No fluid restriction, treatment claims, calorie deficit target or medication advice is included.

References:
- https://www.nhs.uk/live-well/exercise/strength-exercises/
- https://www.nhs.uk/live-well/exercise/strength-and-flex-exercise-plan-how-to-videos/
- https://www.nhs.uk/conditions/dehydration/

## Run the website
Requires Node 20+; no production packages to install.
```
npm test
npm start
```
Open http://localhost:4173. To build a static deployment: `npm run build` (output: `dist/`).

## Render / GitHub
Source is isolated in the `jam-fit/` folder on branch `jam-fit-app` of `cj0build/cj0build`. The existing `main` branch is not changed. The top-level `render.yaml` points to that folder.

Authorize Render, create a Static Site from this repository and choose:
- Branch: `jam-fit-app`
- Root directory: `jam-fit`
- Build command: `npm test && npm run build`
- Publish directory: `dist`
- Auto-deploy: on commit
Alternatively use the root Render Blueprint. For a NEW repository containing just this folder's contents, remove `rootDir: jam-fit` from render.yaml and use your actual branch.

Render static hosting does not require a sleeping application server. No hosting provider guarantees literal 100% availability. Account bandwidth/build limits still apply. Hosting is NOT deployed merely because this file exists.

GitHub sync is SOURCE CODE sync. Render auto-deployment is WEBSITE sync. Neither syncs personal workouts or meals between devices. Use private JSON backups to transfer your records. No credentials or health records belong in GitHub.

## Android APK
Android 8.0+ and an up-to-date Android System WebView. The small wrapper loads its bundled assets from an app-owned HTTPS origin, disables arbitrary file/content access, has no JavaScript-native bridge and opens external HTTPS links in your browser. INTERNET is its only requested permission; cloud app backup is disabled.

The included GitHub Actions workflow builds a test-signed `JAM-FIT-preview.apk` using Android SDK platform 35/build-tools 35.0.0. On a machine with those packages:
```
npm run build
bash scripts/build-apk.sh
```
Output: `output/JAM-FIT-preview.apk`. Signing is verified by apksigner. The default signing key is generated locally and is NOT committed or shared. For stable upgrade signing, supply your own `SIGNING_KEYSTORE`, `SIGNING_ALIAS` and `SIGNING_PASSWORD` securely. A different signing key may require uninstalling an older preview: export logs before uninstalling. This is not a Play Store release and has not been verified on your physical phone.

The delivered APK is offline-bundled; it does not silently replace its executable/UI from a remote site. Use the deployed PWA for live website updates. The Settings Render URL opens the website in the browser and does not merge its storage with the APK. Export/restore data when moving between them.

On Android WebView, use **Settings > Export backup > Copy backup** if the JSON download button is not supported. Restore by pasting the JSON; the entire backup is validated before current records are replaced.

## Regenerating original artwork
Normally GIFs and icons are already included. To regenerate, install `Pillow`, `playwright`, `cairosvg`, and Chrome/Chromium; run `python scripts/generate-media.py`. No fonts, stock pictures or celebrity photographs are bundled. Browser animations use requestAnimationFrame; actual FPS depends on your display, browser and power settings.

## Verification
`npm test`: Node built-in regression tests.
`python tests/browser_test.py`: real-browser UI, storage, GIF and offline reload tests; requires Chrome/Chromium and Playwright.
`python tests/browser_test.py --inline`: local rendering/interaction test using simulated storage. It does not validate service workers or real browser persistence.

## Privacy
Logs stay in localStorage on the current device and origin. Clearing browser/app data removes them. No account, backend, analytics or ad tracking. Backup files contain personal logs: keep them private. External source links follow the destination site's policies.
