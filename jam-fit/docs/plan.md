# JAM FIT Implementation Plan
Goal: deliver a tested mobile web app and Android install package where available.
Architecture: static offline PWA plus secure Android WebView shell. GitHub branch and Render static site.
Tech stack: browser APIs, Node built-in tests, Python Playwright, Java/Android SDK.
Spec: docs/design.md
Global constraints: no private logs in GitHub; no chicken/egg presets; no invented deployment success; main branch untouched.
Review focus: malformed backups; duplicate achievements; offline reload; RTL/320px layout; interrupted sessions.
1. Test state, date, achievement, import validation and food exclusion logic; implement public/core.mjs and data.mjs.
2. Test navigation and persistence; implement public/index.html, style.css, app.mjs, motion.mjs, service worker and manifest.
3. Test native config; implement Android Java wrapper and SDK build script; add Render and GitHub build configurations.
4. Browser-test mobile/desktop/RTL/offline/export/restore; inspect screenshots, package source and GIF previews.
5. Push isolated source branch, run Android workflow and verify actual outcomes. No Render deployment unless authorized.
