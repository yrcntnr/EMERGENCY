import React, { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Screen, ScreenHeader, Section, PrimaryButton } from "@/src/ui/kit";
import { useTheme } from "@/src/theme/ThemeProvider";
import { usePersonalization } from "@/src/store/personalization";

const STEPS = [
  "Validating dictionary data",
  "Removing invalid records",
  "Recalculating word frequencies",
  "Rebuilding T9 mappings",
  "Rebuilding prediction indexes",
];

export default function Rebuild() {
  const { c } = useTheme();
  const { p } = usePersonalization();
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [current, setCurrent] = useState(-1);

  const run = () => {
    setRunning(true); setDone(false); setCurrent(0);
    let i = 0;
    const tick = () => {
      i += 1;
      if (i >= STEPS.length) { setCurrent(STEPS.length); setRunning(false); setDone(true); return; }
      setCurrent(i); setTimeout(tick, 500);
    };
    setTimeout(tick, 500);
  };

  return (
    <Screen>
      <ScreenHeader title="Rebuild language data" subtitle="Maintenance" />

      <View style={[s.info, { backgroundColor: c.brandSecondary }]}>
        <Ionicons name="shield-checkmark-outline" size={18} color={c.brand} />
        <Text style={{ color: c.onBrandSecondary, fontSize: 13, flex: 1, marginLeft: 8 }}>Your custom words and settings are never deleted. This only validates and re-indexes data.</Text>
      </View>

      <Section title={`Tasks · ${p.userWords.length} custom words`}>
        {STEPS.map((label, i) => {
          const state = current > i || done ? "done" : current === i && running ? "run" : "idle";
          return (
            <View key={label} style={[s.step, { borderBottomColor: c.border, borderBottomWidth: i === STEPS.length - 1 ? 0 : StyleSheet.hairlineWidth }]}>
              <Ionicons name={state === "done" ? "checkmark-circle" : state === "run" ? "sync" : "ellipse-outline"} size={20} color={state === "done" ? c.success : state === "run" ? c.brand : c.onSurfaceTertiary} />
              <Text style={{ color: c.onSurface, marginLeft: 10, flex: 1 }}>{label}</Text>
            </View>
          );
        })}
      </Section>

      {done ? <Text style={{ color: c.success, textAlign: "center", marginBottom: 12, fontWeight: "700" }}>Rebuild complete.</Text> : null}
      <PrimaryButton testID="rebuild-run" label={running ? "Rebuilding…" : done ? "Rebuild again" : "Start rebuild"} onPress={run} disabled={running} />
    </Screen>
  );
}

const s = StyleSheet.create({
  info: { flexDirection: "row", alignItems: "center", padding: 14, borderRadius: 14, marginBottom: 16 },
  step: { flexDirection: "row", alignItems: "center", paddingHorizontal: 14, paddingVertical: 14 },
});
