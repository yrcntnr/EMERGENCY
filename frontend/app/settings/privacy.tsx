import React from "react";
import { Text } from "react-native";
import { Screen, ScreenHeader, Section, Row, Toggle } from "@/src/ui/kit";
import { useTheme } from "@/src/theme/ThemeProvider";
import { useSettings } from "@/src/store/settings";
import { usePersonalization } from "@/src/store/personalization";

export default function Privacy() {
  const { c } = useTheme();
  const { settings: st, update } = useSettings();
  const { p, setLearningEnabled, clearLearned } = usePersonalization();

  return (
    <Screen>
      <ScreenHeader title="Privacy" subtitle="You are in control" />

      <Text style={[{ color: c.onSurfaceTertiary, fontSize: 13, lineHeight: 19, marginBottom: 16 }]}>
        Yharcan is privacy-first. Your typing never leaves the device for basic prediction. We never log passwords, never store raw typed text, and disable cloud features in password and sensitive fields.
      </Text>

      <Section title="Data collection">
        <Row icon="school-outline" title="Personalized learning" subtitle="Learn from typing on-device" right={<Toggle testID="pv-learn" value={p.enabled} onChange={setLearningEnabled} />} />
        <Row icon="sparkles-outline" title="Cloud prediction" subtitle="Send context to the cloud (opt-in)" right={<Toggle testID="pv-cloud" value={st.cloudPrediction} onChange={(v) => update({ cloudPrediction: v })} />} />
        <Row icon="people-outline" title="Contact access" subtitle="Use names for suggestions" right={<Toggle testID="pv-contacts" value={st.contactAccess} onChange={(v) => update({ contactAccess: v })} />} />
        <Row icon="stats-chart-outline" title="Product analytics" subtitle="Anonymous feature usage only" right={<Toggle testID="pv-analytics" value={st.analytics} onChange={(v) => update({ analytics: v })} />} />
        <Row icon="bug-outline" title="Crash reporting" right={<Toggle testID="pv-crash" value={st.crashReporting} onChange={(v) => update({ crashReporting: v })} />} last />
      </Section>

      <Section title="Your data">
        <Row icon="refresh-outline" title="Clear learned data" subtitle="Forget learning & recents" onPress={clearLearned} last tint={c.error + "22"} testID="pv-clear" />
      </Section>
    </Screen>
  );
}
