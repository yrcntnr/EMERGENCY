# Yharcan Keyboard — Status Report & Build Guide

_Last updated: 2026-08-10. Read this top to bottom before building._

---

## 1. What is FULLY functional (implemented + tested)

**Offline keyboard engine** (`frontend/src/engine/`) — clean separation from UI, 24/24 unit tests pass (`npx tsx __tests__/engine.test.ts`):
- Turkish **T9** with standard 2–9 mapping + Turkish folding (ç→2, ğ/ı→4, ö→6, ş→7, ü→8, İ→i). `637` → `merhaba` etc.
- English T9.
- QWERTY **word prediction** (prefix, diacritic-insensitive: `tesek` → `teşekkür`).
- **Next-word** prediction (bigrams).
- **Autocorrect** (`tesekkur`→`teşekkür`, `nasilsin`→`nasılsın`, `teh`→`the`).
- **User dictionary + learning** (added/selected words rank higher; removable).
- Emoji keyword suggestions.

**Companion app (Expo/React Native)** — verified end-to-end in preview:
- Onboarding (8 steps) → guest auto-created → tabs.
- In-app **Keyboard Testbed**: QWERTY (TR/EN) + T9 typing into a live field, suggestion bar, commit/backspace/space/enter, language switch, mode switch, symbols/numeric/emoji panels.
- **Theme store + apply** (12 themes, free/premium lock, categories, search). Applied theme drives the keyboard.
- **Language switching** (TR/EN), **settings** (all persisted to storage), **dictionary management** (add/search/delete + T9 key display), **T9 diagnostics** (ranked candidates with score/source/freq), **clipboard** (pin/delete/expiry), **shortcuts**, **personalization/privacy** toggles, **backup/restore** (JSON export/import).
- **Guest mode** fully usable offline. **Google login** button (Emergent-managed) wired for device/web.
- **Premium (test mode)**: server-validated entitlement. Purchase → premium unlocks premium themes/ad-free; restore; cancel. No fake client-side premium.

**Backend (FastAPI + MongoDB)** — 10/10 pytest pass (`tests/test_backend.py`):
- Guest + Google session auth, `/auth/me`, entitlements, premium products/purchase(sim)/restore/cancel, themes+categories, languages, consent-gated cloud sync, privacy-safe analytics.

---

## 2. What is PARTIALLY functional (honest)

- **Native Android IME** (`frontend/native/android/`): a real Kotlin `InputMethodService` + Kotlin `T9Engine` + IME XML + config plugin. It **compiles into an Android build** and is designed to commit text to real fields. **Static-verified only** (plugin loads, `expo config` resolves, files copy into the correct package tree). **NOT yet run on a physical device** — you must build and test it (see §5–§8).
- **Google sign-in**: implemented per Emergent playbook; cannot be automated in preview. Test the real flow on device/web.
- **Voice toolbar button**: intentionally a stub that shows an honest "needs a device build" message (voice STT was explicitly out of scope). It does not silently do nothing.
- **App ↔ native IME data bridge**: the two share the engine *algorithm* (ported to Kotlin), but the app’s chosen settings/user-dictionary are **not** yet read by the native service. Bridging (SharedPreferences/ContentProvider) is left for your next phase.

---

## 3. What is NOT implemented (by your instruction / out of scope)
- German/French/Spanish dictionaries (catalog entries exist; no deep data).
- Swipe typing recognizer (setting + infra only).
- Voice typing (STT), GIF/sticker providers, real Google Play Billing, cloud AI prediction.
- Ads SDK (an ad-free entitlement flag exists server-side; no ad network wired).

---

## 4. Exact files created / modified

**Backend**
- `backend/server.py` (rewritten — full API)
- `backend/requirements.txt` (added `httpx>=0.24.0`)

**Engine** (`frontend/src/engine/`)
- `normalize.ts`, `types.ts`, `dictionary.ts`, `t9.ts`, `prediction.ts`, `autocorrect.ts`, `index.ts`, `emoji.ts`, `data/tr.ts`, `data/en.ts`

**Keyboard UI** (`frontend/src/keyboard/`)
- `kbTheme.ts`, `layouts.ts`, `useKeyboardEngine.ts`, `KeyboardView.tsx`

**Theme / UI / API / State**
- `frontend/src/theme/tokens.ts`, `frontend/src/theme/ThemeProvider.tsx`
- `frontend/src/ui/kit.tsx`
- `frontend/src/api/client.ts`
- `frontend/src/store/settings.tsx`, `auth.tsx`, `personalization.tsx`

**Screens** (`frontend/app/`)
- `_layout.tsx` (rewritten), `index.tsx` (rewritten), `onboarding.tsx`, `premium.tsx`
- `(tabs)/_layout.tsx`, `(tabs)/index.tsx`, `(tabs)/themes.tsx`, `(tabs)/testbed.tsx`, `(tabs)/account.tsx`
- `settings/general.tsx`, `smart-input.tsx`, `appearance.tsx`, `languages.tsx`, `dictionary.tsx`, `shortcuts.tsx`, `personalization.tsx`, `t9-diagnostic.tsx`, `clipboard.tsx`, `gestures.tsx`, `cloud.tsx`, `privacy.tsx`, `backup.tsx`, `help.tsx`, `rebuild.tsx`

**Native IME scaffold**
- `frontend/native/android/ime/YharcanInputMethodService.kt`
- `frontend/native/android/ime/T9Engine.kt`
- `frontend/native/android/xml/method.xml`
- `frontend/native/android/assets/dictionaries/tr.txt`, `en.txt`
- `frontend/plugins/withYharcanKeyboard.js` (Expo config plugin)

**Config / tests / docs**
- `frontend/app.json` (app name, IME plugin, expo-contacts, Android permissions, iOS usage strings)
- `frontend/__tests__/engine.test.ts`, `tests/test_backend.py`
- `memory/PRD.md`, `memory/test_credentials.md`, `YHARCAN_STATUS.md` (this file)

---

## 5. Open the project in Android Studio

Prereqs: **Node 18+**, **Yarn**, **JDK 17**, **Android Studio** (SDK + Platform-Tools).

```bash
cd frontend
yarn install
npx expo prebuild --platform android      # generates frontend/android/ and RUNS the IME config plugin
```
Then in Android Studio: **Open** → select `frontend/android` → let Gradle sync.

After prebuild you will find the native keyboard at:
```
frontend/android/app/src/main/java/com/emergent/yharcankeyboard/ime/YharcanInputMethodService.kt
frontend/android/app/src/main/java/com/emergent/yharcankeyboard/ime/T9Engine.kt
frontend/android/app/src/main/res/xml/method.xml
frontend/android/app/src/main/assets/dictionaries/{tr,en}.txt
```
and the `<service …BIND_INPUT_METHOD>` injected into `AndroidManifest.xml`.

> Keep `frontend/native/**` and `frontend/plugins/withYharcanKeyboard.js`. If you re-run `expo prebuild --clean`, the plugin re-copies these into `android/`. To edit the IME directly in Android Studio, edit the copies under `android/app/src/main/…` (and mirror changes back into `native/` if you plan to re-prebuild).

---

## 6. Build the APK

**Android Studio:** Build → Build Bundle(s)/APK(s) → **Build APK(s)**.

**CLI (debug, installable immediately):**
```bash
cd frontend/android
./gradlew assembleDebug
# → app/build/outputs/apk/debug/app-debug.apk
```
**CLI (release, needs signing):**
```bash
./gradlew assembleRelease
# → app/build/outputs/apk/release/app-release.apk
```

## 7. Build the AAB (for Play Store)
```bash
cd frontend/android
./gradlew bundleRelease
# → app/build/outputs/bundle/release/app-release.aab
```
Release APK/AAB require a signing keystore — in Android Studio use **Build → Generate Signed Bundle / APK** and create/select a keystore, or add a `signingConfigs` block in `android/app/build.gradle`.

## 8. Enable the keyboard on a real Android phone
1. Install the APK: `adb install app-debug.apk` (or Run ▶ from Android Studio).
2. Open **Yharcan Keyboard**, finish onboarding.
3. Phone **Settings → System → Languages & input → On-screen keyboard → Manage keyboards** → toggle **Yharcan Keyboard** on.
4. Open any app with a text field → tap the keyboard-switch icon (bottom bar) → choose **Yharcan**.
5. Type — the native QWERTY/T9 keyboard commits text into the field.

---

## 9. Remaining manual steps you must perform
1. `npx expo prebuild --platform android` locally (generates `android/`; not committed to keep the Expo/EAS flow intact).
2. Create a **release keystore** and signing config for release APK/AAB.
3. **Test the native IME on a device** (unverified by the build environment).
4. (Optional) Bridge app settings/dictionary → native service via SharedPreferences if you want the app’s learned words inside the system keyboard.
5. (Optional) Grow `android/app/src/main/assets/dictionaries/*.txt` for a larger native vocabulary.

## 10. Run the test suites
```bash
# backend (server must be running)
cd /app && python -m pytest tests/test_backend.py -q
# engine
cd frontend && npx tsx __tests__/engine.test.ts
```
