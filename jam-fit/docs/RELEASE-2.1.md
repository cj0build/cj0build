# JAM FIT Studio 2.1 — 23 December 2026

## Upgrades
- Distraction-free, responsive tutorial focus dialog with Escape-to-close, restored focus, slow-motion controls and selectable teaching frames.
- Larger mobile controls, clearer labels and visible keyboard focus. Existing original seven illustrated guides and 25 FPS GIFs retained.
- Two- or three-day weekly strength goal, reflected in the calendar and weekly progress ring.
- Optional rest-end chime (user gesture/browser audio policy applies) and screen-awake preference while an active workout is visible (device/API support applies).
- Three-way merging of concurrent meal/activity additions; deletions do not reappear. Conflicting edits to the same active session are reported and the latest saved version is loaded for retry.
- Immediate storage-denial notice, corrupt-data recovery, and backward-compatible v1 backup imports.
- Explicit offline/private-storage status and user-approved web update activation, disabled during an active workout.
- Public version.json reports the actual deployed version/commit without user data.

## Privacy and compatibility
Storage key `jamfit.v1` and schema 1 remain. No personal logs or backups are uploaded. This remains an independent general-fitness application, not an endorsed Road House or medical product. Food content has not been medically revalidated or expanded in this release.

## Android limitation
This release upgrades the hosted website/installable PWA. The previously distributed native Studio APK is not remotely updated. Its signing key was not retained by the earlier workflow, so a compatible in-place native update cannot be signed from the available artifacts. Existing apps and their records are not removed. Do not uninstall to force a differently signed update; export a backup first. The build workflow does not create a misleading randomly re-signed release. Future native releases require a controlled signing-key/migration setup. The original native source remains available.

## Deployment limitation
Render reports autoDeploy=yes but no automatic deploy was observed after prior source updates. Render documentation requires a connected Git-provider integration; merely cloning a public repository does not provide automatic deployments. This release is explicitly deployed and verified. A connected Git provider or a private deployment hook is still needed before automatic publishing can be claimed.

## Verification
`npm test`; `npm run build`; `python tests/browser_test.py`; `python tests/upgrade_browser.py`; `python tests/update_browser.py`. Local inline tests simulate storage where the authoring environment blocks local HTTP; CI runs the real HTTP, persistence and offline suites. Live checks use fresh isolated browser contexts, not the user's local records. No physical Android installation test is claimed.

## Technical references
- https://render.com/docs/deploys
- https://developer.mozilla.org/en-US/docs/Web/API/Screen_Wake_Lock_API
- https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers
