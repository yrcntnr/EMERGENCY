import React from "react";
import { Text, Linking, Platform } from "react-native";
import Constants from "expo-constants";
import { Screen, ScreenHeader, Section, Row } from "@/src/ui/kit";
import { useTheme } from "@/src/theme/ThemeProvider";

export default function Help() {
  const { c } = useTheme();
  return (
    <Screen>
      <ScreenHeader title="Help & about" />

      <Section title="Setup">
        <Row icon="power-outline" title="Enable the keyboard" subtitle="Settings → System → Languages & input" onPress={() => { if (Platform.OS === "android") Linking.sendIntent?.("android.settings.INPUT_METHOD_SETTINGS").catch(() => {}); }} testID="help-enable" />
        <Row icon="swap-horizontal-outline" title="Switch to Yharcan" subtitle="Tap the keyboard switcher while typing" last />
      </Section>

      <Section title="About" footer="Yharcan Keyboard — an original product. Not affiliated with any other keyboard brand.">
        <Row icon="phone-portrait-outline" title="Version" subtitle={`${Constants.expoConfig?.version ?? "1.0.0"} · offline engine`} />
        <Row icon="hardware-chip-outline" title="Native keyboard (IME)" subtitle="Included as native build scaffold" last />
      </Section>

      <Text style={{ color: c.onSurfaceTertiary, fontSize: 12, lineHeight: 18, marginTop: 4 }}>
        The system-wide Android keyboard is provided as a native Kotlin InputMethodService that compiles into the release build. It cannot run inside Expo Go or this web preview — use the in-app Testbed to try the engine here, and a device build to type inside other apps.
      </Text>
    </Screen>
  );
}
