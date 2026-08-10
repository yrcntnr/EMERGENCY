import React, { useState } from "react";
import { View, Text, StyleSheet, Pressable, ScrollView, Platform, Linking } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useSettings } from "@/src/store/settings";
import { useAuth } from "@/src/store/auth";
import { useTheme } from "@/src/theme/ThemeProvider";
import { PrimaryButton, GhostButton } from "@/src/ui/kit";
import { KB_THEMES } from "@/src/keyboard/kbTheme";
import type { LangCode } from "@/src/engine/types";

const HERO = "https://images.unsplash.com/photo-1603735468910-51890e88eae4?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200";

export default function Onboarding() {
  const { c } = useTheme();
  const { settings, update, setOnboarded } = useSettings();
  const { loginWithGoogle, continueAsGuest, user } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const total = 8;

  const finish = async () => {
    if (!user) await continueAsGuest();
    setOnboarded(true);
    router.replace("/(tabs)");
  };
  const next = () => (step < total - 1 ? setStep(step + 1) : finish());

  const toggleLang = (code: LangCode) => {
    const has = settings.enabledLangs.includes(code);
    if (has && settings.enabledLangs.length === 1) return;
    update({ enabledLangs: has ? settings.enabledLangs.filter((l) => l !== code) : [...settings.enabledLangs, code] });
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.surface }} edges={["top", "bottom"]}>
      <View style={s.progressWrap}>
        {Array.from({ length: total }).map((_, i) => (
          <View key={i} style={[s.dot, { backgroundColor: i <= step ? c.brand : c.surfaceTertiary }]} />
        ))}
      </View>

      <ScrollView contentContainerStyle={{ padding: 24, flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {step === 0 && (
          <View style={{ flex: 1 }}>
            <Image source={{ uri: HERO }} style={s.hero} contentFit="cover" />
            <Text style={[s.title, { color: c.onSurface }]}>Yharcan Keyboard</Text>
            <Text style={[s.body, { color: c.onSurfaceTertiary }]}>A fast, private, multilingual keyboard with real T9 and smart prediction — built for Turkish and English.</Text>
          </View>
        )}
        {step === 1 && (
          <Feature c={c} items={[
            ["keypad-outline", "Real T9 engine", "Ranked word candidates from numeric input, offline."],
            ["language-outline", "Turkish + English", "First-class Turkish handling and mixed-language typing."],
            ["bulb-outline", "Smart prediction", "Next-word, autocorrect and personalized learning."],
            ["color-palette-outline", "Themes", "A full theme store with free and premium designs."],
          ]} title="What you get" />
        )}
        {step === 2 && (
          <Info c={c} icon="settings-outline" title="Enable the keyboard"
            body="On your device, open Settings → System → Languages & input → On-screen keyboard, and turn on Yharcan Keyboard.">
            <GhostButton label="Open keyboard settings" testID="open-ime-settings" onPress={() => {
              if (Platform.OS === "android") Linking.sendIntent?.("android.settings.INPUT_METHOD_SETTINGS").catch(() => {});
            }} />
            <Text style={[s.note, { color: c.onSurfaceTertiary }]}>Works on a real device build. In this preview, explore everything in the in-app Testbed.</Text>
          </Info>
        )}
        {step === 3 && (
          <Info c={c} icon="swap-horizontal-outline" title="Select Yharcan"
            body="Tap your keyboard switch icon and choose Yharcan as your active input method whenever you type." />
        )}
        {step === 4 && (
          <View>
            <Text style={[s.title, { color: c.onSurface }]}>Choose languages</Text>
            {([["tr", "Türkçe", "Turkish"], ["en", "English", "English"]] as const).map(([code, native, name]) => {
              const on = settings.enabledLangs.includes(code as LangCode);
              return (
                <Pressable key={code} testID={`onb-lang-${code}`} onPress={() => toggleLang(code as LangCode)}
                  style={[s.opt, { backgroundColor: c.surfaceSecondary, borderColor: on ? c.brand : c.border, borderWidth: on ? 2 : 1 }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={[s.optTitle, { color: c.onSurface }]}>{native}</Text>
                    <Text style={{ color: c.onSurfaceTertiary, fontSize: 13 }}>{name}</Text>
                  </View>
                  <Ionicons name={on ? "checkmark-circle" : "ellipse-outline"} size={24} color={on ? c.brand : c.onSurfaceTertiary} />
                </Pressable>
              );
            })}
          </View>
        )}
        {step === 5 && (
          <View>
            <Text style={[s.title, { color: c.onSurface }]}>Default layout</Text>
            {([["qwerty", "QWERTY", "Full keyboard"], ["t9", "T9", "Classic phone keypad"]] as const).map(([m, t, d]) => {
              const on = settings.defaultMode === m;
              return (
                <Pressable key={m} testID={`onb-mode-${m}`} onPress={() => update({ defaultMode: m as any })}
                  style={[s.opt, { backgroundColor: c.surfaceSecondary, borderColor: on ? c.brand : c.border, borderWidth: on ? 2 : 1 }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={[s.optTitle, { color: c.onSurface }]}>{t}</Text>
                    <Text style={{ color: c.onSurfaceTertiary, fontSize: 13 }}>{d}</Text>
                  </View>
                  <Ionicons name={on ? "checkmark-circle" : "ellipse-outline"} size={24} color={on ? c.brand : c.onSurfaceTertiary} />
                </Pressable>
              );
            })}
          </View>
        )}
        {step === 6 && (
          <View>
            <Text style={[s.title, { color: c.onSurface }]}>Pick a theme</Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
              {Object.entries(KB_THEMES).slice(0, 6).map(([id, pal]) => {
                const on = settings.activeThemeId === id;
                return (
                  <Pressable key={id} testID={`onb-theme-${id}`} onPress={() => update({ activeThemeId: id })}
                    style={[s.themeCard, { backgroundColor: pal.background, borderColor: on ? c.brand : "transparent", borderWidth: 3 }]}>
                    <View style={[s.themeKey, { backgroundColor: pal.keyBackground }]}><Text style={{ color: pal.keyText }}>A</Text></View>
                    <View style={[s.themeKey, { backgroundColor: pal.accent }]} />
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}
        {step === 7 && (
          <View>
            <Text style={[s.title, { color: c.onSurface }]}>Sign in (optional)</Text>
            <Text style={[s.body, { color: c.onSurfaceTertiary }]}>Sign in with Google to sync settings, dictionary and themes across devices. You can skip and stay as a guest.</Text>
            {user && !user.is_guest ? (
              <View style={[s.opt, { backgroundColor: c.brandSecondary, borderColor: c.brand, borderWidth: 1 }]}>
                <Ionicons name="checkmark-circle" size={22} color={c.brand} />
                <Text style={{ color: c.onSurface, marginLeft: 10, fontWeight: "600" }}>Signed in as {user.name}</Text>
              </View>
            ) : (
              <PrimaryButton icon="logo-google" label="Continue with Google" testID="onb-google" onPress={loginWithGoogle} />
            )}
            <View style={{ height: 12 }} />
            <Text style={[s.note, { color: c.onSurfaceTertiary }]}>Guest mode keeps everything on-device. Premium is a simulated purchase in this build.</Text>
          </View>
        )}
      </ScrollView>

      <View style={{ padding: 24, paddingTop: 8 }}>
        <PrimaryButton testID="onb-next" label={step === total - 1 ? "Start typing" : "Continue"} onPress={next} />
        {step > 0 && step < total - 1 ? (
          <Pressable testID="onb-skip" onPress={finish} style={{ alignItems: "center", paddingTop: 14 }}>
            <Text style={{ color: c.onSurfaceTertiary, fontWeight: "600" }}>Skip setup</Text>
          </Pressable>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

function Feature({ c, items, title }: any) {
  return (
    <View>
      <Text style={[s.title, { color: c.onSurface }]}>{title}</Text>
      {items.map(([icon, t, d]: any) => (
        <View key={t} style={[s.featRow]}>
          <View style={[s.featIcon, { backgroundColor: c.brandTertiary }]}><Ionicons name={icon} size={22} color={c.onBrandTertiary} /></View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: c.onSurface, fontWeight: "700", fontSize: 16 }}>{t}</Text>
            <Text style={{ color: c.onSurfaceTertiary, fontSize: 13, marginTop: 2 }}>{d}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}
function Info({ c, icon, title, body, children }: any) {
  return (
    <View style={{ alignItems: "center", paddingTop: 20 }}>
      <View style={[s.bigIcon, { backgroundColor: c.brandSecondary }]}><Ionicons name={icon} size={40} color={c.brand} /></View>
      <Text style={[s.title, { color: c.onSurface, textAlign: "center" }]}>{title}</Text>
      <Text style={[s.body, { color: c.onSurfaceTertiary, textAlign: "center" }]}>{body}</Text>
      <View style={{ width: "100%", marginTop: 8 }}>{children}</View>
    </View>
  );
}

const s = StyleSheet.create({
  progressWrap: { flexDirection: "row", gap: 6, paddingHorizontal: 24, paddingTop: 8 },
  dot: { flex: 1, height: 4, borderRadius: 2 },
  hero: { width: "100%", height: 240, borderRadius: 24, marginBottom: 24 },
  title: { fontSize: 28, fontWeight: "800", letterSpacing: -0.5, marginBottom: 12 },
  body: { fontSize: 15, lineHeight: 22, marginBottom: 16 },
  note: { fontSize: 12, lineHeight: 17, marginTop: 12, textAlign: "center" },
  featRow: { flexDirection: "row", gap: 14, alignItems: "center", marginBottom: 18 },
  featIcon: { width: 48, height: 48, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  bigIcon: { width: 88, height: 88, borderRadius: 28, alignItems: "center", justifyContent: "center", marginBottom: 20 },
  opt: { flexDirection: "row", alignItems: "center", padding: 16, borderRadius: 16, marginBottom: 12 },
  optTitle: { fontSize: 17, fontWeight: "700" },
  themeCard: { width: "30%", aspectRatio: 0.9, borderRadius: 16, padding: 8, justifyContent: "flex-end", gap: 6 },
  themeKey: { height: 22, borderRadius: 6, alignItems: "center", justifyContent: "center" },
});
