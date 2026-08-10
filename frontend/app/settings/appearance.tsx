import React from "react";
import { View } from "react-native";
import { Screen, ScreenHeader, Section, Row, Segmented, Stepper } from "@/src/ui/kit";
import { useSettings } from "@/src/store/settings";

export default function Appearance() {
  const { settings: st, update } = useSettings();
  return (
    <Screen>
      <ScreenHeader title="Keyboard appearance" subtitle="Size, spacing & position" />

      <Section title="Size">
        <Row title="Keyboard height" right={<Stepper value={st.keyboardHeight} min={0.8} max={1.3} step={0.05} onChange={(v) => update({ keyboardHeight: v })} format={(v) => `${Math.round(v * 100)}%`} />} />
        <Row title="Font size" right={<Stepper value={st.fontSize} min={0.85} max={1.25} step={0.05} onChange={(v) => update({ fontSize: v })} format={(v) => `${Math.round(v * 100)}%`} />} />
        <Row title="Key corner radius" right={<Stepper value={st.keyRadius} min={2} max={20} step={2} onChange={(v) => update({ keyRadius: v })} format={(v) => `${v}px`} />} />
        <Row title="Key spacing" last right={<Stepper value={st.keySpacing} min={2} max={10} step={1} onChange={(v) => update({ keySpacing: v })} format={(v) => `${v}px`} />} />
      </Section>

      <Section title="Position">
        <Row title="Bottom margin" right={<Stepper value={st.bottomMargin} min={0} max={40} step={4} onChange={(v) => update({ bottomMargin: v })} format={(v) => `${v}px`} />} />
        <Row title="Side margin" right={<Stepper value={st.sideMargin} min={0} max={30} step={4} onChange={(v) => update({ sideMargin: v })} format={(v) => `${v}px`} />} />
        <Row title="One-handed mode" last right={<Segmented testID="seg-onehand" value={st.oneHanded}
          options={[{ label: "Off", value: "normal" }, { label: "Left", value: "left" }, { label: "Right", value: "right" }]}
          onChange={(v) => update({ oneHanded: v })} />} />
      </Section>

      <Section title="Default layout">
        <Row title="Layout" last right={<Segmented testID="seg-defmode" value={st.defaultMode}
          options={[{ label: "QWERTY", value: "qwerty" }, { label: "T9", value: "t9" }]}
          onChange={(v) => update({ defaultMode: v })} />} />
      </Section>
    </Screen>
  );
}
