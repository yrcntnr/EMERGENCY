import React, { useMemo, useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Screen, ScreenHeader, Section } from "@/src/ui/kit";
import { useTheme } from "@/src/theme/ThemeProvider";
import { useSettings } from "@/src/store/settings";
import { usePersonalization } from "@/src/store/personalization";
import { t9Candidates } from "@/src/engine/t9";
import { wordToDigits } from "@/src/engine";

const SOURCE_COLOR: Record<string, string> = { user: "#2E6E45", recent: "#4A607A", dictionary: "#415C49", "next-word": "#8A7A45", autocorrect: "#BA1A1A" };

export default function T9Diagnostic() {
  const { c } = useTheme();
  const { settings } = useSettings();
  const { p } = usePersonalization();
  const [digits, setDigits] = useState("6374222");
  const [probe, setProbe] = useState("merhaba");

  const langs = settings.mixedLanguage ? settings.enabledLangs : [settings.activeLang];
  const candidates = useMemo(() => t9Candidates(digits, langs, p, 20), [digits, langs, p]);
  const probeDigits = useMemo(() => wordToDigits(probe), [probe]);

  const pads = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "←", "0", "C"];

  return (
    <Screen>
      <ScreenHeader title="T9 diagnostics" subtitle="Developer tool" />

      <View style={[s.devNote, { backgroundColor: c.warning + "22", borderColor: c.warning }]}>
        <Ionicons name="flask-outline" size={16} color={c.warning} />
        <Text style={{ color: c.onSurface, fontSize: 12, flex: 1, marginLeft: 8 }}>Inspect how numeric sequences map to ranked words. Hidden in production builds.</Text>
      </View>

      <Section title="Numeric input">
        <View style={{ padding: 14 }}>
          <Text style={[s.digits, { color: c.brand }]}>{digits || "—"}</Text>
          <View style={s.pad}>
            {pads.map((k) => (
              <Pressable key={k} testID={`t9d-${k}`} onPress={() => {
                if (k === "←") setDigits((d) => d.slice(0, -1));
                else if (k === "C") setDigits("");
                else setDigits((d) => d + k);
              }} style={[s.padKey, { backgroundColor: c.surfaceTertiary }]}>
                <Text style={{ color: c.onSurface, fontSize: 18, fontWeight: "700" }}>{k}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </Section>

      <Section title={`Ranked candidates (${candidates.length})`}>
        {candidates.length === 0 ? <Text style={{ color: c.onSurfaceTertiary, padding: 14 }}>No matches for this sequence.</Text> :
          candidates.map((cd, i) => (
            <View key={cd.word} testID={`t9d-cand-${i}`} style={[s.cand, { borderBottomColor: c.border, borderBottomWidth: i === candidates.length - 1 ? 0 : StyleSheet.hairlineWidth }]}>
              <Text style={{ color: c.onSurfaceTertiary, width: 22, fontWeight: "700" }}>{i + 1}</Text>
              <Text style={{ color: c.onSurface, fontWeight: "700", flex: 1, fontSize: 15 }}>{cd.word}</Text>
              <View style={[s.tag, { backgroundColor: (SOURCE_COLOR[cd.source] ?? c.brand) + "22" }]}>
                <Text style={{ color: SOURCE_COLOR[cd.source] ?? c.brand, fontSize: 10, fontWeight: "700" }}>{cd.source}</Text>
              </View>
              <Text style={{ color: c.onSurfaceTertiary, fontSize: 11, marginLeft: 8, width: 82, textAlign: "right" }}>s{Math.round(cd.score)} · f{cd.freq}</Text>
            </View>
          ))}
      </Section>

      <Section title="Word → T9 key">
        <View style={{ padding: 14 }}>
          <TextInput testID="t9d-probe" value={probe} onChangeText={setProbe} autoCapitalize="none"
            placeholder="Type a word" placeholderTextColor={c.onSurfaceTertiary}
            style={[s.probe, { backgroundColor: c.surfaceTertiary, color: c.onSurface }]} />
          <Text style={{ color: c.onSurfaceTertiary, marginTop: 10 }}>Digit key: <Text style={{ color: c.brand, fontWeight: "800", fontSize: 16 }}>{probeDigits || "—"}</Text></Text>
        </View>
      </Section>
    </Screen>
  );
}

const s = StyleSheet.create({
  devNote: { flexDirection: "row", alignItems: "center", padding: 12, borderRadius: 12, borderWidth: 1, marginBottom: 16 },
  digits: { fontSize: 30, fontWeight: "800", letterSpacing: 3, marginBottom: 12, textAlign: "center" },
  pad: { flexDirection: "row", flexWrap: "wrap", gap: 8, justifyContent: "space-between" },
  padKey: { width: "31%", height: 50, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  cand: { flexDirection: "row", alignItems: "center", paddingHorizontal: 14, paddingVertical: 11 },
  tag: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  probe: { borderRadius: 12, paddingHorizontal: 14, height: 48, fontSize: 16 },
});
