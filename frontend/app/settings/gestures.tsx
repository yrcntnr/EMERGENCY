import React from "react";
import { Screen, ScreenHeader, Section, Row, Toggle } from "@/src/ui/kit";
import { useSettings } from "@/src/store/settings";

export default function Gestures() {
  const { settings: st, update } = useSettings();
  const T = (key: keyof typeof st, testID: string) => (
    <Toggle testID={testID} value={st[key] as boolean} onChange={(v) => update({ [key]: v } as any)} />
  );
  return (
    <Screen>
      <ScreenHeader title="Gestures" subtitle="Swipe & spacebar actions" />
      <Section title="Typing" footer="Gestures only fire when enabled here.">
        <Row icon="hand-left-outline" title="Swipe typing" subtitle="Glide across letters to form words" right={T("swipeTyping", "g-swipe")} />
        <Row icon="text-outline" title="Sentence gestures" subtitle="Advanced sentence input" right={T("sentenceGestures", "g-sentence")} last />
      </Section>
      <Section title="Editing">
        <Row icon="backspace-outline" title="Swipe to delete" subtitle="Swipe left on backspace" right={T("swipeToDelete", "g-del")} />
        <Row icon="swap-horizontal-outline" title="Swipe to move cursor" subtitle="Slide on the spacebar" right={T("swipeCursor", "g-cursor")} />
        <Row icon="globe-outline" title="Spacebar swipe language" subtitle="Swipe space to switch language" right={T("spaceSwipeLang", "g-lang")} />
        <Row icon="flash-outline" title="Gesture shortcuts" right={T("gestureShortcuts", "g-short")} last />
      </Section>
    </Screen>
  );
}
