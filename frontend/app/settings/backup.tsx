import React, { useState } from "react";
import { View, Text, TextInput, StyleSheet, KeyboardAvoidingView, Platform } from "react-native";
import * as Clipboard from "expo-clipboard";
import { Screen, ScreenHeader, Section, Row, PrimaryButton, GhostButton } from "@/src/ui/kit";
import { useTheme } from "@/src/theme/ThemeProvider";
import { useSettings } from "@/src/store/settings";
import { usePersonalization } from "@/src/store/personalization";

export default function Backup() {
  const { c } = useTheme();
  const { settings, update } = useSettings();
  const { p, shortcuts, importWords } = usePersonalization();
  const [payload, setPayload] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  const exportData = async () => {
    const data = {
      version: 1, exportedAt: new Date().toISOString(),
      userWords: p.userWords, learned: p.learned, shortcuts, settings,
    };
    const json = JSON.stringify(data, null, 2);
    setPayload(json);
    await Clipboard.setStringAsync(json);
    setMsg("Backup JSON copied to clipboard.");
    setTimeout(() => setMsg(null), 2500);
  };

  const importData = () => {
    try {
      const data = JSON.parse(payload);
      if (Array.isArray(data.userWords)) importWords(data.userWords.map((u: any) => ({ word: u.word, lang: u.lang || "tr" })));
      if (data.settings) update(data.settings);
      setMsg("Backup restored.");
    } catch {
      setMsg("Invalid backup JSON.");
    }
    setTimeout(() => setMsg(null), 2500);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Screen>
        <ScreenHeader title="Backup & restore" subtitle="Your data, portable" />
        {msg ? <Text style={{ color: c.brand, marginBottom: 12 }}>{msg}</Text> : null}

        <Section title="Export" footer="Includes words, learned frequencies, shortcuts and settings as JSON.">
          <Row icon="download-outline" title="Create backup" subtitle="Copies JSON to clipboard" onPress={exportData} last testID="backup-export" />
        </Section>

        <Section title="Restore">
          <View style={{ padding: 14 }}>
            <TextInput testID="backup-input" value={payload} onChangeText={setPayload} multiline placeholder="Paste backup JSON here" placeholderTextColor={c.onSurfaceTertiary}
              style={[s.inp, { backgroundColor: c.surfaceTertiary, color: c.onSurface }]} />
            <View style={{ height: 10 }} />
            <PrimaryButton testID="backup-import" label="Restore from JSON" icon="cloud-upload-outline" onPress={importData} />
          </View>
        </Section>

        <Text style={{ color: c.onSurfaceTertiary, fontSize: 12, textAlign: "center" }}>Cloud backup is available for signed-in users from the Cloud screen.</Text>
      </Screen>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({ inp: { borderRadius: 12, padding: 12, minHeight: 120, textAlignVertical: "top", fontSize: 12, fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace" } });
