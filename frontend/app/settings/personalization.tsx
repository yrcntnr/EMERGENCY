import React, { useState } from "react";
import { Text } from "react-native";
import * as Contacts from "expo-contacts";
import { useRouter } from "expo-router";
import { Screen, ScreenHeader, Section, Row, Toggle } from "@/src/ui/kit";
import { useTheme } from "@/src/theme/ThemeProvider";
import { useSettings } from "@/src/store/settings";
import { usePersonalization } from "@/src/store/personalization";
import { useAuth } from "@/src/store/auth";

export default function Personalization() {
  const { c } = useTheme();
  const router = useRouter();
  const { settings, update } = useSettings();
  const { p, setLearningEnabled, importWords, clearLearned } = usePersonalization();
  const { isPremium } = useAuth();
  const [status, setStatus] = useState<string | null>(null);

  const importContacts = async () => {
    const perm = await Contacts.requestPermissionsAsync();
    if (perm.status !== "granted") {
      update({ contactAccess: false });
      setStatus("Contacts permission denied. The keyboard keeps working without it.");
      return;
    }
    const { data } = await Contacts.getContactsAsync({ fields: [Contacts.Fields.Name] });
    const names: { word: string; lang: any }[] = [];
    data.forEach((ct) => (ct.name || "").split(/\s+/).forEach((n) => { if (n.length > 1) names.push({ word: n.toLowerCase(), lang: settings.activeLang }); }));
    importWords(names.slice(0, 500));
    update({ contactAccess: true });
    setStatus(`Added ${Math.min(names.length, 500)} contact names to your dictionary.`);
  };

  return (
    <Screen>
      <ScreenHeader title="Personalization" subtitle="Make it yours" />
      {status ? <Text style={{ color: c.brand, marginBottom: 12 }}>{status}</Text> : null}

      <Section title="Learning" footer="Learning happens on-device. Turn it off any time; nothing is uploaded without consent.">
        <Row icon="school-outline" title="Learn from my typing" subtitle="Rank words you use more often" right={<Toggle testID="pers-learn" value={p.enabled} onChange={setLearningEnabled} />} />
        <Row icon="book-outline" title="User dictionary" subtitle={`${p.userWords.length} custom · ${Object.keys(p.learned).length} learned`} onPress={() => router.push("/settings/dictionary")} last />
      </Section>

      <Section title="Contacts">
        <Row icon="people-outline" title="Get contact names" subtitle="Improve suggestions for names" onPress={importContacts} last testID="pers-contacts" />
      </Section>

      <Section title="Cloud">
        <Row icon="cloud-outline" title="Cloud dictionary" subtitle={isPremium ? "Sync your words securely" : "Premium feature"}
          right={<Toggle testID="pers-cloud" value={isPremium && settings.cloudPrediction} onChange={(v) => isPremium ? update({ cloudPrediction: v }) : router.push("/premium")} />} last />
      </Section>

      <Section>
        <Row icon="refresh-outline" title="Forget learned words" subtitle="Clears learning & recents" onPress={() => { clearLearned(); setStatus("Learned data cleared."); }} last tint={c.error + "22"} testID="pers-forget" />
      </Section>
    </Screen>
  );
}
