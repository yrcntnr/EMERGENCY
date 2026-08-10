/**
 * Expo config plugin: withYharcanKeyboard
 *
 * Wires the native Android IME (Kotlin InputMethodService) into the prebuilt
 * Android project so a real APK/AAB installs Yharcan as a system keyboard.
 *
 * It runs ONLY during `expo prebuild` / native builds. It never executes in
 * Expo Go or the web preview (Metro), so it cannot affect the dev preview.
 *
 * Actions during prebuild:
 *   1. Copy native/android/ime/*.kt      -> app/src/main/java/<pkg>/ime/
 *   2. Copy native/android/xml/method.xml -> app/src/main/res/xml/
 *   3. Copy native/android/assets/*       -> app/src/main/assets/
 *   4. Declare the <service> (BIND_INPUT_METHOD) in AndroidManifest.xml
 */
const {
  withAndroidManifest,
  withDangerousMod,
  AndroidConfig,
} = require("@expo/config-plugins");
const fs = require("fs");
const path = require("path");

const SERVICE = "com.emergent.yharcankeyboard.ime.YharcanInputMethodService";

function copyDir(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

const withNativeFiles = (config) =>
  withDangerousMod(config, [
    "android",
    (cfg) => {
      try {
        const projectRoot = cfg.modRequest.projectRoot;
        const platformRoot = cfg.modRequest.platformProjectRoot; // android/
        const nativeRoot = path.join(projectRoot, "native", "android");
        const pkgPath = "com/emergent/yharcankeyboard/ime";
        const mainSrc = path.join(platformRoot, "app", "src", "main");

        copyDir(path.join(nativeRoot, "ime"), path.join(mainSrc, "java", pkgPath));
        copyDir(path.join(nativeRoot, "xml"), path.join(mainSrc, "res", "xml"));
        copyDir(path.join(nativeRoot, "assets"), path.join(mainSrc, "assets"));
      } catch (e) {
        console.warn("[withYharcanKeyboard] native copy skipped:", e.message);
      }
      return cfg;
    },
  ]);

const withImeService = (config) =>
  withAndroidManifest(config, (cfg) => {
    const app = AndroidConfig.Manifest.getMainApplicationOrThrow(cfg.modResults);
    app.service = app.service || [];
    const exists = app.service.some(
      (s) => s.$["android:name"] === SERVICE
    );
    if (!exists) {
      app.service.push({
        $: {
          "android:name": SERVICE,
          "android:label": "Yharcan Keyboard",
          "android:permission": "android.permission.BIND_INPUT_METHOD",
          "android:exported": "true",
        },
        "intent-filter": [
          { action: [{ $: { "android:name": "android.view.InputMethod" } }] },
        ],
        "meta-data": [
          {
            $: {
              "android:name": "android.view.im",
              "android:resource": "@xml/method",
            },
          },
        ],
      });
    }
    return cfg;
  });

module.exports = function withYharcanKeyboard(config) {
  config = withNativeFiles(config);
  config = withImeService(config);
  return config;
};
