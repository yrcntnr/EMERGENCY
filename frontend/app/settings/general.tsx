import React from "react";
import { Screen, ScreenHeader, Section, Row, Toggle, Segmented } from "@/src/ui/kit";
import { useSettings } from "@/src/store/settings";

export default function General() {
  const { settings: st, update } = useSettings();
  return (
    <Screen>
      <ScreenHeader title="General settings" subtitle="Feedback & behaviour" />

      <Section title="Appearance">
        <Row title="App theme" last right={<Segmented testID="seg-appearance" value={st.appearance}
          options={[{ label: "System", value: "system" }, { label: "Light", value: "light" }, { label: "Dark", value: "dark" }]}
          onChange={(v) => update({ appearance: v })} />} />
      </Section>

      <Section title="Key press">
        <Row title="Key popup" right={<Segmented testID="seg-popup" value={st.keyPopup}
          options={[{ label: "Off", value: "off" }, { label: "Normal", value: "normal" }, { label: "Large", value: "large" }]}
          onChange={(v) => update({ keyPopup: v })} />} />
        <Row title="Long press delay" last right={<Segmented testID="seg-delay" value={st.longPressDelay}
          options={[200, 300, 400, 500, 600].map((v) => ({ label: `${v}`, value: v }))}
          onChange={(v) => update({ longPressDelay: v })} />} />
      </Section>

      <Section title="Feedback">
        <Row title="Vibration" right={<Segmented testID="seg-vibration" value={st.vibration}
          options={[{ label: "Off", value: "off" }, { label: "Light", value: "light" }, { label: "Med", value: "medium" }, { label: "Strong", value: "strong" }]}
          onChange={(v) => update({ vibration: v })} />} />
        <Row title="Key sound" last right={<Segmented testID="seg-sound" value={st.keySound}
          options={[{ label: "Off", value: "off" }, { label: "Low", value: "low" }, { label: "Med", value: "medium" }, { label: "High", value: "high" }]}
          onChange={(v) => update({ keySound: v })} />} />
      </Section>

      <Section title="Interface">
        <Row title="Input animation" right={<Toggle testID="tg-anim" value={st.inputAnimation} onChange={(v) => update({ inputAnimation: v })} />} />
        <Row title="Pop smiley" right={<Toggle testID="tg-smiley" value={st.popSmiley} onChange={(v) => update({ popSmiley: v })} />} />
        <Row title="Toolbar" subtitle="Show the tools row above keys" right={<Toggle testID="tg-toolbar" value={st.toolbarEnabled} onChange={(v) => update({ toolbarEnabled: v })} />} />
        <Row title="Smart suggestion bar" right={<Toggle testID="tg-smart" value={st.smartSuggestion} onChange={(v) => update({ smartSuggestion: v })} />} />
        <Row title="Fullscreen text field" right={<Toggle testID="tg-fs" value={st.fullscreenText} onChange={(v) => update({ fullscreenText: v })} />} />
        <Row title="Typing speed meter" last right={<Toggle testID="tg-wpm" value={st.typingSpeedMeter} onChange={(v) => update({ typingSpeedMeter: v })} />} />
      </Section>
    </Screen>
  );
}
