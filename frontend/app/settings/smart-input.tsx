import React from "react";
import { Screen, ScreenHeader, Section, Row, Toggle, Segmented } from "@/src/ui/kit";
import { useSettings } from "@/src/store/settings";

export default function SmartInput() {
  const { settings: st, update } = useSettings();
  const T = (key: keyof typeof st, testID: string) => (
    <Toggle testID={testID} value={st[key] as boolean} onChange={(v) => update({ [key]: v } as any)} />
  );
  return (
    <Screen>
      <ScreenHeader title="Smart input" subtitle="Prediction & correction" />

      <Section title="Prediction">
        <Row title="Word prediction" right={T("prediction", "tg-prediction")} />
        <Row title="Contextual prediction" subtitle="Use previous word for next-word" right={T("contextualPrediction", "tg-context")} />
        <Row title="Emoji prediction" right={T("emojiPrediction", "tg-emojipred")} />
        <Row title="Personalized learning" subtitle="Rank your words higher" right={T("personalization", "tg-personal")} last />
      </Section>

      <Section title="Correction">
        <Row title="Automatic correction" right={T("autocorrect", "tg-autocorrect")} />
        <Row title="Automatic capitalization" right={T("autoCapitalize", "tg-autocap")} />
        <Row title="Automatic space" right={T("autoSpace", "tg-autospace")} />
        <Row title="Space selects next word" right={T("spaceSelectsNext", "tg-spacenext")} />
        <Row title="Automatic save of new words" last right={T("autoSave", "tg-autosave")} />
      </Section>

      <Section title="Typing">
        <Row title="Swipe typing" subtitle="Glide across letters (QWERTY)" right={T("swipeTyping", "tg-swipe")} />
        <Row title="Sentence gestures" right={T("sentenceGestures", "tg-sentence")} />
        <Row title="Mixed language input" subtitle="Predict across enabled languages" last right={T("mixedLanguage", "tg-mixed")} />
      </Section>

      <Section title="Candidates">
        <Row title="Number of candidates" right={<Segmented testID="seg-candcount" value={st.candidateCount}
          options={[{ label: "3", value: 3 }, { label: "5", value: 5 }, { label: "More", value: 7 }]}
          onChange={(v) => update({ candidateCount: v as any })} />} />
        <Row title="Candidate style" last right={<Segmented testID="seg-candstyle" value={st.candidateStyle}
          options={[{ label: "Classic", value: "classic" }, { label: "Modern", value: "modern" }]}
          onChange={(v) => update({ candidateStyle: v })} />} />
      </Section>
    </Screen>
  );
}
