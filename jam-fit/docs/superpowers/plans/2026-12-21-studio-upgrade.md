# JAM FIT Studio Implementation Plan
> Execute inline; no subagent tool available.
**Goal:** Improve instructional clarity and mobile UI, deploy verified code and deliver a rebuilt APK.
**Architecture:** Keep v1 state and app flows; add pure pose geometry and controllable Canvas coach; override visual system in a separate stylesheet.
**Tech Stack:** JavaScript ES modules, Canvas, CSS, Node test, Playwright, Android SDK, Render static hosting.
**Spec:** docs/design-v2.md
## Constraints
No main-branch changes. No personal logs or keys in GitHub. English/Arabic/RTL. Offline bundled assets. No clinical endorsement of diet claims.
## Review focus
Narrow screens and RTL; pause/reduced-motion/hidden-tab CPU; old backups; offline assets; stale service-worker updates; Android signing continuity.
## Tasks
- [x] Add failing pose / UI / offline-cache tests, implement sculpted figures and coach metadata, pass tests.
- [x] Add controllable learning guide and modern responsive UI; run baseline and new browser tests.
- [x] Generate matching GIFs, version app/cache, set verified live URL; package and test.
- [ ] Publish only reviewed changes on jam-fit-app, verify Render deploy and live mobile browser.
- [ ] Rebuild Android through CI, inspect artifacts/signature metadata, deliver APK/source/screenshots and honest limits.
