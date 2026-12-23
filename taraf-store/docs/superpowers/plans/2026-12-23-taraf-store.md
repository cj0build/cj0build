# Taraf Store Implementation Plan

> **For agentic workers:** Use executing-plans task-by-task.

**Goal:** Ship a functioning Taraf quote-store website and preview Android APK.
**Architecture:** Static ES modules; file-based catalogue; client-side quote flow; Java WebView with HTTPS local fallback; GitHub + Render.
**Tech Stack:** HTML, CSS, JavaScript, Node built-in test runner, Android Java.
**Spec:** docs/superpowers/specs/2026-12-23-taraf-store.md

## Global Constraints
No fabricated business data; no paid resources selected; no modifications to other repositories/services; no credentials or private signing keys committed.

## Review Focus
Corrupt storage must not crash. Arabic input must filter. Unknown product IDs must be ignored. Quantity/area limits reject nonfinite/negative inputs. WhatsApp must never claim automatic order acceptance. Mobile must not horizontally overflow. Network errors fall back safely.

## Task 1: Catalogue and business logic
- [ ] Write test/core.test.mjs for filtering, area math, input limits, quote formatting and corrupt data.
- [ ] Run tests and verify failures before implementing public/core.mjs.
- [ ] Extract source-derived images; create public/data/catalogue.json with provenance and unpriced categories.
- [ ] Implement core.mjs; rerun all tests.

## Task 2: Storefront
- [ ] Implement public/index.html, styles.css, app.mjs, manifest.webmanifest and sw.js.
- [ ] Test Arabic and English, category filters, empty search, details, favourites, basket, calculator, WhatsApp link and modal keyboard handling.
- [ ] Inspect desktop/mobile screenshots and reduced-motion behaviour.

## Task 3: Deployment
- [ ] Use isolated GitHub branch, transfer tested source/assets through a temporary free Render endpoint and integrity-checked GitHub workflow if direct binary upload is unavailable.
- [ ] Deploy Render static site with auto-deploy. Check HTTP and actual live content.
- [ ] Remove temporary import workflow and suspend temporary transfer service.

## Task 4: Android and handoff
- [ ] Build source with trusted SDK tools, bundled offline assets, allowed HTTPS origin and external-link routing.
- [ ] Verify APK signature, package metadata and assets. Distinguish compile validation from physical-device testing.
- [ ] Provide source ZIP, APK, screenshots, deployment status and launch limitations.


## Execution decisions
- Native wrapper keeps live and packaged fallback on the same owned store origin, with a strict offline-asset allowlist; no JavaScript bridge.
- Source transfer uses a SHA-256 verified ZIP of this project only. No temporary server or paid database is required.
- Local Chromium checks use an in-memory rendering fixture due environment navigation restrictions; limitations are recorded in verification/status.md.
- Local web/business-logic and Java URL-policy tasks complete. Remote compilation and live deployment are verified independently.
