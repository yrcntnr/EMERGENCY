import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Screen, Section, Row } from "@/src/ui/kit";
import { useTheme } from "@/src/theme/ThemeProvider";
import { useAuth } from "@/src/store/auth";

export default function SettingsHome() {
  const { c } = useTheme();
  const router = useRouter();
  const { isPremium } = useAuth();
  const go = (p: string) => () => router.push(p as any);

  return (
    <Screen>
      <View style={s.top}>
        <View>
          <Text style={[s.brand, { color: c.onSurface }]}>Yharcan</Text>
          <Text style={{ color: c.onSurfaceTertiary, fontSize: 13 }}>Keyboard settings</Text>
        </View>
        <Pressable testID="header-premium-badge" onPress={go("/premium")} style={[s.badge, { backgroundColor: isPremium ? c.brand : c.brandSecondary }]}>
          <Ionicons name={isPremium ? "star" : "star-outline"} size={14} color={isPremium ? c.onBrand : c.brand} />
          <Text style={{ color: isPremium ? c.onBrand : c.brand, fontWeight: "700", fontSize: 12, marginLeft: 4 }}>{isPremium ? "Premium" : "Free"}</Text>
        </Pressable>
      </View>

      {!isPremium && (
        <Pressable testID="premium-cta" onPress={go("/premium")} style={[s.promo, { backgroundColor: c.brand }]}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: c.onBrand, fontWeight: "800", fontSize: 16 }}>Go Premium</Text>
            <Text style={{ color: c.onBrand, opacity: 0.85, fontSize: 13, marginTop: 2 }}>Ad-free, premium themes, cloud sync & more</Text>
          </View>
          <Ionicons name="arrow-forward-circle" size={30} color={c.onBrand} />
        </Pressable>
      )}

      <Section title="Input">
        <Row icon="keypad-outline" title="Keyboard testbed" subtitle="Type with the live engine" onPress={go("/(tabs)/testbed")} testID="row-testbed" />
        <Row icon="options-outline" title="General settings" subtitle="Popup, delay, sound, vibration" onPress={go("/settings/general")} testID="row-general" />
        <Row icon="bulb-outline" title="Smart input" subtitle="Prediction, autocorrect, swipe" onPress={go("/settings/smart-input")} testID="row-smart" />
        <Row icon="resize-outline" title="Keyboard appearance" subtitle="Height, size, one-handed" onPress={go("/settings/appearance")} testID="row-appearance" last />
      </Section>

      <Section title="Languages & words">
        <Row icon="language-outline" title="Languages" subtitle="Turkish, English & more" onPress={go("/settings/languages")} testID="row-languages" />
        <Row icon="book-outline" title="Dictionary" subtitle="Add, edit and learned words" onPress={go("/settings/dictionary")} testID="row-dictionary" />
        <Row icon="flash-outline" title="Text shortcuts" subtitle="Expand snippets while typing" onPress={go("/settings/shortcuts")} testID="row-shortcuts" />
        <Row icon="person-outline" title="Personalization" subtitle="Contacts & learning" onPress={go("/settings/personalization")} testID="row-personalization" />
        <Row icon="pulse-outline" title="T9 diagnostics" subtitle="Inspect candidate scoring" onPress={go("/settings/t9-diagnostic")} testID="row-t9" last />
      </Section>

      <Section title="Content">
        <Row icon="color-palette-outline" title="Themes" subtitle="Browse the theme store" onPress={go("/(tabs)/themes")} testID="row-themes" />
        <Row icon="clipboard-outline" title="Clipboard" subtitle="Recent & pinned items" onPress={go("/settings/clipboard")} testID="row-clipboard" />
        <Row icon="hand-left-outline" title="Gestures" subtitle="Swipe & spacebar actions" onPress={go("/settings/gestures")} last testID="row-gestures" />
      </Section>

      <Section title="Account & data">
        <Row icon="cloud-outline" title="Cloud sync" subtitle="Sync settings & dictionary" onPress={go("/settings/cloud")} testID="row-cloud" />
        <Row icon="shield-checkmark-outline" title="Privacy" subtitle="Learning, analytics, contacts" onPress={go("/settings/privacy")} testID="row-privacy" />
        <Row icon="save-outline" title="Backup & restore" subtitle="Export or import your data" onPress={go("/settings/backup")} testID="row-backup" />
        <Row icon="information-circle-outline" title="Help & about" onPress={go("/settings/help")} last testID="row-help" />
      </Section>
    </Screen>
  );
}

const s = StyleSheet.create({
  top: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 16 },
  brand: { fontSize: 28, fontWeight: "800", letterSpacing: -0.6 },
  badge: { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999 },
  promo: { flexDirection: "row", alignItems: "center", padding: 18, borderRadius: 20, marginBottom: 16, gap: 12 },
});
