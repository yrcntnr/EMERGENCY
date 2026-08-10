import React, { useMemo, useReducer, useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Screen, ScreenHeader, Section } from "@/src/ui/kit";
import { useTheme } from "@/src/theme/ThemeProvider";
import { useSettings } from "@/src/store/settings";
import { usePersonalization } from "@/src/store/personalization";
import { T9Engine } from "@/src/engine/t9/T9Engine";
import { wordToDigits } from "@/src/engine/t9/T9Mapper";

const SOURCE_COLOR: Record<string, string> = {
  personal: "#2E6E45", recent: "#4A607A", dictionary: "#415C49", completion: "#8A7A45",
};

export default function T9Diagnostic() {
  const { c } = useTheme();
  const { settings } = useSettings();
  const { p } = usePersonalization();
  const [, force] = useReducer((x) => x + 1, 0);
  const [selected, setSelected] = useState<string | null>(null);
  const [probe, setProbe] = useState("aşk");

  const langs = settings.mixedLanguage ? settings.enabledLangs : [settings.activeLang];
  const engine = useMemo(() => new T9Engine(langs), []);
  // keep engine languages current
  engine.setLanguages(langs);

  const candidates = engine.candidates(p, 20);
  const pads = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "←", "0", "C"];

  const press = (k: string) => {
    if (k === "←") engine.backspace();
    else if (k === "C") { engine.reset(); setSelected(null); }
    else engine.press(k);
    force();
  };

  return (
    <Screen>
      <ScreenHeader title="T9 diagnostics" subtitle="Proves the T9 engine (not autocomplete)" />

      <View style={[s.devNote, { backgroundColor: c.warning + "22", borderColor: c.warning }]}>
        <Ionicons name="flask-outline" size={16} color={c.warning} />
        <Text style={{ color: c.onSurface, fontSize: 12, flex: 1, marginLeft: 8 }}>
          Presses go to T9Engine. Digits are NEVER committed — only the ranked words below.
        </Text>
      </View>

      <Section title={`Numeric sequence · lang ${langs.join("+").toUpperCase()}`}>
        <View style={{ padding: 14 }}>
          <Text testID="t9d-seq" style={[s.digits, { color: c.brand }]}>{engine.sequence || "—"}</Text>
          <View style={s.pad}>
            {pads.map((k) => (
              <Pressable key={k} testID={`t9d-${k}`} onPress={() => press(k)} style={[s.padKey, { backgroundColor: c.surfaceTertiary }]}>
                <Text style={{ color: c.onSurface, fontSize: 18, fontWeight: "700" }}>{k}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </Section>

      {selected ? (
        <View style={[s.selBox, { backgroundColor: c.brandSecondary }]}>
          <Ionicons name="checkmark-circle" size={16} color={c.brand} />
          <Text style={{ color: c.onBrandSecondary, marginLeft: 8, fontWeight: "700" }}>Selected: {selected}</Text>
        </View>
      ) : null}

      <Section title={`Ranked candidates (${candidates.length})`}>
        {candidates.length === 0 ? <Text style={{ color: c.onSurfaceTertiary, padding: 14 }}>No matches for this sequence.</Text> :
          candidates.map((cd, i) => (
            <Pressable key={cd.word} testID={`t9d-cand-${i}`} onPress={() => setSelected(cd.word)}
              style={[s.cand, { borderBottomColor: c.border, borderBottomWidth: i === candidates.length - 1 ? 0 : StyleSheet.hairlineWidth }]}>
              <Text style={{ color: c.onSurfaceTertiary, width: 22, fontWeight: "700" }}>{i + 1}</Text>
              <Text style={{ color: c.onSurface, fontWeight: "700", flex: 1, fontSize: 15 }}>{cd.word}</Text>
              <View style={[s.tag, { backgroundColor: (SOURCE_COLOR[cd.source] ?? c.brand) + "22" }]}>
                <Text style={{ color: SOURCE_COLOR[cd.source] ?? c.brand, fontSize: 10, fontWeight: "700" }}>{cd.source}{cd.exact ? "·exact" : ""}</Text>
              </View>
              <Text style={{ color: c.onSurfaceTertiary, fontSize: 11, marginLeft: 8, width: 88, textAlign: "right" }}>s{Math.round(cd.score)} · f{cd.freq}</Text>
            </Pressable>
          ))}
      </Section>

      <Section title="Word → T9 key">
        <View style={{ padding: 14, flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {["merhaba", "aşk", "ben", "teşekkür", "güzel", "the", "you"].map((w) => (
            <Pressable key={w} testID={`t9d-probe-${w}`} onPress={() => setProbe(w)} style={[s.chip, { backgroundColor: probe === w ? c.brand : c.surfaceTertiary }]}>
              <Text style={{ color: probe === w ? c.onBrand : c.onSurface, fontWeight: "600", fontSize: 13 }}>{w}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={{ color: c.onSurfaceTertiary, paddingHorizontal: 14, paddingBottom: 14 }}>
          {probe} → <Text style={{ color: c.brand, fontWeight: "800", fontSize: 16 }}>{wordToDigits(probe)}</Text>
        </Text>
      </Section>
    </Screen>
  );
}

const s = StyleSheet.create({
  devNote: { flexDirection: "row", alignItems: "center", padding: 12, borderRadius: 12, borderWidth: 1, marginBottom: 16 },
  digits: { fontSize: 30, fontWeight: "800", letterSpacing: 3, marginBottom: 12, textAlign: "center" },
  pad: { flexDirection: "row", flexWrap: "wrap", gap: 8, justifyContent: "space-between" },
  padKey: { width: "31%", height: 50, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  selBox: { flexDirection: "row", alignItems: "center", padding: 12, borderRadius: 12, marginBottom: 16 },
  cand: { flexDirection: "row", alignItems: "center", paddingHorizontal: 14, paddingVertical: 11 },
  tag: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  chip: { paddingHorizontal: 12, height: 32, borderRadius: 999, alignItems: "center", justifyContent: "center" },
});
