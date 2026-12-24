# Taraf Store v1.1.0 Preview

A lightweight Arabic/English flooring showroom and quotation application.

## Improvements
- Compare up to three catalogue ranges side by side, including across search/category filters.
- Share a specific collection using a language-aware link without exposing quotation-form details.
- Bilingual downloads and help section with direct GitHub release access on the website.
- Keyboard-accessible comparison and sharing dialogs, mobile layout, and updated offline website cache.
- Social-sharing metadata and verified APK publishing with SHA-256 checksums.
- Native Android rebuilds no longer silently generate a replacement signing key.

## Downloads
Use **Taraf-Store-Preview.apk** to install the Android preview. **SHA256SUMS.txt** contains file checksums. **Browser-Verification.json** and **APK-Verification.txt** record automated checks. The source ZIP includes the Taraf project and its workflows.

## Versions and limitations
- Website: **1.1.0**. Android shell: **1.0-preview**, package `com.taraf.store`, versionCode 1, Android 8+.
- The APK is the original signed binary, deliberately preserved without rebuilding or changing its signing identity. It loads the updated website online; its bundled offline edition remains the original website.
- This is a **prerelease for sideloading**, not a Google Play production release. No physical-device or emulator installation test has been performed.
- This is a **quotation store**, not paid checkout. Prices, availability, delivery and final product specifications require business confirmation.
- WhatsApp messages are prepared for the customer to review and send; none are sent automatically.
- Keep Play Protect enabled. A future native build requires managed private signing material and upgrade-path testing.

Live store: https://taraf-golden-threads.onrender.com/
