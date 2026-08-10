# Yharcan Keyboard — PRD & Build Log

## Original problem statement
Build "Yharcan Keyboard", a production-quality Android keyboard product inspired by TouchPal (original identity, no copied assets). Two components: (1) the keyboard engine, (2) the companion/settings app. Real Android IME, T9, QWERTY, Turkish+English, prediction, autocorrect, personal dictionary, themes+store, premium, ads, Google login, cloud sync, privacy, settings, testing, production packaging.

## Agreed first-build scope (user choices)
- Option 1b: full companion app + backend + working in-app keyboard testbed + native Android IME scaffolding.
- Languages 2a: Turkish + English deep quality; architecture extensible to more.
- Auth 3b: Google login + guest (guest fully usable).
- Payments 4a: full premium architecture with SIMULATED/test purchases (Google Play Billing later, no rebuild).
- Cloud prediction 5d: none in first build; excellent OFFLINE engine is the priority.

## Honest technical limitation (reported to user)
A real system-wide Android IME requires a native Kotlin `InputMethodService`; it CANNOT run in Expo Go or the web preview and cannot be verified here. It is included as native scaffolding (compiles into a device build). The engine is exercised via the in-app **Keyboard/Testbed** tab in this environment.

## Architecture
### Backend (FastAPI + MongoDB) — `/app/backend/server.py`
Modular routers: auth (Emergent Google + guest), profile/account, premium (products/entitlement/purchase/restore/cancel), themes+categories, languages, cloud sync (consent-gated), analytics (event whitelist, strips text). Server-side entitlement (never client-trusted). Collections seeded: premium_products, languages, theme_categories, themes. Indexes on users/sessions/entitlements/themes/cloud_sync.

### Offline engine (modular) — `/app/frontend/src/engine/`
- `normalize.ts` standard T9 map + Turkish folding (ç→2, ğ/ı→4, ö→6, ş→7, ü→8; İ→i).
- `t9.ts` numeric→ranked candidates (exact + prefix completion).
- `prediction.ts` QWERTY prefix (diacritic-insensitive) + next-word bigrams.
- `autocorrect.ts` correction tables + bounded edit distance.
- `dictionary.ts` base dict + user words + learned boosts + recency.
- `data/tr.ts`, `data/en.ts` frequency lists, bigrams, corrections.
- `emoji.ts` catalog + keyword suggestions (mutlu→😊, love→❤️).
- `index.ts` facade + personalization mutations (learn/add/remove/forget).

### Keyboard UI (shared with future IME contract) — `/app/frontend/src/keyboard/`
`useKeyboardEngine.ts` (input model), `KeyboardView.tsx` (QWERTY/T9/symbols/numeric/emoji + suggestion bar + scrollable toolbar), `layouts.ts`, `kbTheme.ts` (12 offline themes).

### Native IME scaffold — `/app/frontend/native/android/` + `plugins/withYharcanKeyboard.js`
Kotlin `YharcanInputMethodService.kt` (InputConnection: commit/delete/enter/cursor/selection, QWERTY+T9, sensitive-field detection), `T9Engine.kt` (Kotlin engine port, asset dictionaries), `xml/method.xml`, bundled `assets/dictionaries/{tr,en}.txt`. Config plugin injects the `<service>` + copies files at prebuild only (safe for preview).

### State/stores — `/app/frontend/src/store/`
`settings.tsx` (all keyboard/app settings, persisted), `auth.tsx` (Emergent Google + guest + deep-link session), `personalization.tsx` (user dict, learning, clipboard w/ 24h expiry, shortcuts, installed themes).

## Screens implemented
Onboarding (8 steps), Tabs: Settings home / Theme Store / Keyboard Testbed / Account. Premium. Settings: general, smart-input, appearance, languages, dictionary, shortcuts, personalization, t9-diagnostic, clipboard, gestures, cloud, privacy, backup, help, rebuild.

## Testing (done, dated 2026-08-10)
- Engine unit tests 24/24 pass — `npx tsx __tests__/engine.test.ts` (T9 mapping, Turkish chars, prediction, autocorrect, language switching, mixed language, user dict, learning, emoji).
- Backend pytest 10/10 pass — `/app/tests/test_backend.py`.
- Testing agent: backend 100%; frontend ~92% then fixed the one critical bug (T9 keypad index) — re-verified: T9 `637` → `merhaba` candidates, no crash.

## Privacy posture
Offline-first; typing never sent for basic prediction; passwords/sensitive fields excluded (native IME checks inputType); dictionary sync only with explicit consent; analytics whitelisted + text stripped.

## Backlog / next phases
- P1: connect Google Play Billing (RevenueCat) to existing entitlement model; real theme purchases.
- P1: swipe-typing gesture recognizer (setting + infra exist); voice input on device build.
- P2: cloud prediction (opt-in), GIF/sticker providers, more languages (data packs), live/animated themes, ads SDK behind existing ad abstraction.
- P2: device-build QA of native IME inside WhatsApp/Chrome/SMS.
