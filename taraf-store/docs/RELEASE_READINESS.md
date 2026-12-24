# Release and production readiness

## Implemented
The existing bilingual catalogue, quote basket, favourites and area calculator are retained. Added range comparison (maximum three), safe share links, a downloads/help section, social metadata, and offline caching of the new modules. Comparison data is session-only; form details are not placed in shared links.

Publishing workflow: `.github/workflows/taraf-release.yml`. It runs tests, verifies APK bytes and signing certificate, exercises browser journeys, packages source, creates a non-overwriting prerelease, then downloads the APK again and compares it byte-for-byte. Production branch: `taraf-store-app`. Review branch: `taraf-release-review` does not publish releases.

## Not complete / business decisions required
1. Test installation and all flows on physical Android devices and an emulator before treating the APK as production-ready.
2. Establish a persistent signing key and a tested native upgrade path. The original preview was signed by an ephemeral runner key; its recovery has not been established. The current APK is preserved. Never claim a newly generated key is compatible with existing installations.
3. Native build secrets are not provisioned: TARAF_KEYSTORE_BASE64, TARAF_KEYSTORE_PASSWORD, TARAF_KEY_PASSWORD, TARAF_KEY_ALIAS. Keep them in GitHub Actions secrets, never source. Native builds create a candidate artifact, not an automatic replacement for the published APK.
4. Confirm Render's Git provider authorization and observe a new commit deploy automatically. An autoDeploy flag alone is not proof of a working webhook. Current deployment can be updated independently; a manually synchronized deployment is not automatic sync.
5. Supply approved SKUs, prices, stock, shipping/returns and payment-provider account before adding paid checkout. No payment information or backend orders are collected now.
6. Custom-domain DNS and Google Play listing are not configured by this release.
7. A future native APK should refresh its bundled offline assets, allow the new public assets in its URL policy, bump versionCode, and undergo device testing. Online website features already work through the existing wrapper.

No paid server, database, analytics or third-party font is added. Hosting/build quotas still apply.
