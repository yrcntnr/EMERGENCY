import React, { useMemo, useState } from "react";
import { View, Text, StyleSheet, Pressable, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import * as Clipboard from "expo-clipboard";
import { useSettings } from "@/src/store/settings";
import { usePersonalization } from "@/src/store/personalization";
import { useTheme } from "@/src/theme/ThemeProvider";
import { useKeyboardEngine } from "@/src/keyboard/useKeyboardEngine";
import { KeyboardView } from "@/src/keyboard/KeyboardView";
import { resolveKbTheme } from "@/src/keyboard/kbTheme";

export default function Testbed() {
  const { c } = useTheme();
  const router = useRouter();
  const { settings, update } = useSettings();
  const { p, shortcuts, learnWord, addClip, clipboard } = usePersonalization();
  const [banner, setBanner] = useState<string | null>(null);
  const [showClip, setShowClip] = useState(false);

  const engine = useKeyboardEngine({ settings, p, shortcuts, onLearn: learnWord });
  const palette = useMemo(() => resolveKbTheme(settings.activeThemeId), [settings.activeThemeId]);

  const flash = (m: string) => { setBanner(m); setTimeout(() => setBanner(null), 2200); };

  const onAction = (a: string) => {
    switch (a) {
      case "clipboard": setShowClip(true); break;
      case "voice": flash("Voice input needs a device build (microphone)."); break;
      case "resize": {
        const steps = [0.85, 1, 1.15, 1.3];
        const i = steps.findIndex((v) => Math.abs(v - settings.keyboardHeight) < 0.01);
        update({ keyboardHeight: steps[(i + 1) % steps.length] }); break;
      }
      case "keysound": {
        const order = ["off", "low", "medium", "high"] as const;
        update({ keySound: order[(order.indexOf(settings.keySound) + 1) % 4] });
        flash(`Key sound: ${order[(order.indexOf(settings.keySound) + 1) % 4]}`); break;
      }
      case "prediction": update({ prediction: !settings.prediction }); flash(`Prediction ${!settings.prediction ? "on" : "off"}`); break;
      case "theme": router.push("/(tabs)/themes"); break;
      case "settings": router.push("/(tabs)"); break;
      case "gif": flash("GIF provider connects in a later build."); break;
      case "sticker": flash("Sticker packs connect in a later build."); break;
      case "edit": {
        Clipboard.getStringAsync().then((t) => { if (t) engine.commitText(t); }); break;
      }
      case "trends": flash("Trending phrases coming soon."); break;
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.surface }} edges={["top"]}>
      <View style={s.head}>
        <Text style={[s.title, { color: c.onSurface }]}>Keyboard testbed</Text>
        <View style={s.headBtns}>
          <Pressable testID="tb-copy" onPress={async () => { if (engine.text) { await Clipboard.setStringAsync(engine.text); addClip(engine.text); flash("Copied to clipboard"); } }} style={[s.hBtn, { backgroundColor: c.surfaceSecondary }]}>
            <Ionicons name="copy-outline" size={18} color={c.onSurface} />
          </Pressable>
          <Pressable testID="tb-clear" onPress={engine.clear} style={[s.hBtn, { backgroundColor: c.surfaceSecondary }]}>
            <Ionicons name="trash-outline" size={18} color={c.onSurface} />
          </Pressable>
        </View>
      </View>

      <View style={{ flex: 1, paddingHorizontal: 16 }}>
        <View style={[s.field, { backgroundColor: c.surfaceSecondary, borderColor: c.border }]}>
          <ScrollView>
            <Text testID="tb-text" style={{ color: c.onSurface, fontSize: 17, lineHeight: 24 }}>
              {engine.text}
              {engine.mode === "t9" && engine.t9buf ? <Text style={{ color: c.brand }}>{`[${engine.t9buf}]`}</Text> : null}
              <Text style={{ color: c.brand }}>|</Text>
            </Text>
            {!engine.text && !engine.t9buf ? <Text style={{ color: c.onSurfaceTertiary, fontSize: 15 }}>Tap keys below to test typing…</Text> : null}
          </ScrollView>
        </View>

        <View style={s.meta}>
          <Meta c={c} label="Mode" value={engine.mode.toUpperCase()} />
          <Meta c={c} label="Lang" value={engine.lang.toUpperCase()} />
          <Meta c={c} label="Words" value={String(engine.text.trim() ? engine.text.trim().split(/\s+/).length : 0)} />
          {settings.typingSpeedMeter ? <Meta c={c} label="WPM" value={String(engine.wpm)} /> : null}
        </View>

        {banner ? (
          <View style={[s.banner, { backgroundColor: c.surfaceInverse }]}>
            <Text style={{ color: c.onSurfaceInverse, fontWeight: "600", fontSize: 13 }}>{banner}</Text>
          </View>
        ) : null}
      </View>

      {showClip ? (
        <Pressable testID="clip-backdrop" onPress={() => setShowClip(false)} style={s.backdrop}>
          <Pressable style={[s.clipSheet, { backgroundColor: c.surface }]} onPress={() => {}}>
            <Text style={[s.sheetTitle, { color: c.onSurface }]}>Clipboard</Text>
            {clipboard.length === 0 ? <Text style={{ color: c.onSurfaceTertiary }}>No items yet. Copy text to see it here.</Text> : null}
            <ScrollView style={{ maxHeight: 260 }}>
              {clipboard.map((it) => (
                <Pressable key={it.id} testID={`clip-${it.id}`} onPress={() => { engine.commitText(it.text); setShowClip(false); }}
                  style={[s.clipItem, { borderBottomColor: c.border }]}>
                  {it.pinned ? <Ionicons name="pin" size={14} color={c.brand} style={{ marginRight: 6 }} /> : null}
                  <Text numberOfLines={2} style={{ color: c.onSurface, flex: 1 }}>{it.text}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </Pressable>
        </Pressable>
      ) : null}

      <KeyboardView engine={engine} palette={palette} settings={settings} onAction={onAction} heightScale={settings.keyboardHeight} />
    </SafeAreaView>
  );
}

function Meta({ c, label, value }: any) {
  return (
    <View style={[s.metaBox, { backgroundColor: c.surfaceSecondary }]}>
      <Text style={{ color: c.onSurfaceTertiary, fontSize: 10, fontWeight: "700" }}>{label}</Text>
      <Text style={{ color: c.onSurface, fontSize: 15, fontWeight: "700" }}>{value}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  head: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingTop: 8, paddingBottom: 4 },
  title: { fontSize: 22, fontWeight: "800", letterSpacing: -0.5 },
  headBtns: { flexDirection: "row", gap: 8 },
  hBtn: { width: 38, height: 38, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  field: { flex: 1, borderRadius: 16, borderWidth: 1, padding: 14, marginTop: 8, marginBottom: 10 },
  meta: { flexDirection: "row", gap: 8, marginBottom: 10 },
  metaBox: { flex: 1, borderRadius: 12, padding: 10, alignItems: "center", gap: 2 },
  banner: { position: "absolute", bottom: 12, alignSelf: "center", paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, left: 16, right: 16, alignItems: "center" },
  backdrop: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "#0008", justifyContent: "flex-end", zIndex: 10 },
  clipSheet: { padding: 20, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingBottom: 32 },
  sheetTitle: { fontSize: 18, fontWeight: "800", marginBottom: 12 },
  clipItem: { flexDirection: "row", alignItems: "center", paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth },
});
