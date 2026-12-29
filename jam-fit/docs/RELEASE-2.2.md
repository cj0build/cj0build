# JAM FIT Studio 2.2 — Calm interface & review team

## User experience
- Today shows a compact, date-aware suggested plan, resume/start action, weekly goal and quick shortcuts. On a light or rest day, logging completed activity is the primary option; strength remains optional. Nothing is marked complete automatically.
- Static thumbnails reduce visual noise; exercise playback starts paused. Exercise links preserve the selected guide on reload. A labelled Focus button opens the large illustrated guide. GIFs, position slider, slow motion, bilingual cues and reduced-motion support remain.
- Larger labels, quieter graphite surfaces, readable red actions, current-page navigation, and a visible rest/set count in the workout action bar. The final set exposes Finish & save there.
- Food logging is near the top; source limitations remain visible. No new nutrition claims or chicken/egg presets.
- The active service worker reads only its own asset cache. Non-app assets, including version metadata, are not cached by the worker. The data schema and export format are unchanged. Existing APKs are unchanged; use the installable web app for this release.

## Review team
`npm run review` runs the full automated release gate and writes `output/review-team.json`. `npm run review -- --inline` checks in a Chromium environment that cannot access localhost; it is explicitly a partial gate, not an offline/persistence certification.

For model-backed collaboration, start a local OpenAI-compatible model server such as Ollama with a model already installed, then run `REVIEW_MODEL=<installed-model> npm run review -- --ai`. Optionally set `REVIEW_URL` to its local HTTP chat completions endpoint (default `http://127.0.0.1:11434/v1/chat/completions`). Six separate role calls receive the test evidence and prior replies: UX designer → exercise reviewer → engineer → QA reviewer → UX revision → release lead. They discuss proposed fixes, then return a report for review. The program does not execute generated code or allow a model to publish. No user records or secrets are sent; only fixed public source excerpts and test summaries. The model transport and message exchange are unit-tested with a stub; real model calls require the configured local model. No extra hosting or model subscriptions are created.

## Release gate
Run the unit tests, real browser regressions, and service-worker lifecycle tests before advancing the release branch. Verify the deployed version separately. Use synthetic data for all checks. Android signing and cross-device sync remain separate work.
