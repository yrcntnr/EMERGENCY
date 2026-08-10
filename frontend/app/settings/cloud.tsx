import React, { useState } from "react";
import { Text } from "react-native";
import { useRouter } from "expo-router";
import { Screen, ScreenHeader, Section, Row, Toggle } from "@/src/ui/kit";
import { useTheme } from "@/src/theme/ThemeProvider";
import { useSettings } from "@/src/store/settings";
import { useAuth } from "@/src/store/auth";
import { usePersonalization } from "@/src/store/personalization";
import { safe } from "@/src/api/client";

export default function Cloud() {
  const { c } = useTheme();
  const router = useRouter();
  const { settings, update } = useSettings();
  const { token, user, isPremium } = useAuth();
  const { p } = usePersonalization();
  const [msg, setMsg] = useState<string | null>(null);
  const guest = !user || user.is_guest;

  const push = async (consent: boolean) => {
    const res = await safe("/sync/push", { method: "POST", token, body: { settings, shortcuts: [], user_dictionary: consent ? p.userWords : null, consent } });
    setMsg(res ? (consent ? "Settings + dictionary synced." : "Settings synced (dictionary not uploaded).") : "Cloud unavailable — working offline.");
    setTimeout(() => setMsg(null), 3000);
  };

  return (
    <Screen>
      <ScreenHeader title="Cloud" subtitle="Sync & cloud prediction" />
      {msg ? <Text style={{ color: c.brand, marginBottom: 12 }}>{msg}</Text> : null}

      <Section title="Synchronization" footer={guest ? "Sign in from the Account tab to enable cloud sync." : "Your dictionary is only uploaded when you explicitly allow it."}>
        <Row icon="cloud-upload-outline" title="Sync settings" subtitle="Push your preferences" onPress={guest ? undefined : () => push(false)} testID="cloud-push-settings" />
        <Row icon="cloud-done-outline" title="Sync dictionary (with consent)" subtitle={isPremium ? "Upload personal words" : "Premium feature"} onPress={guest ? undefined : () => isPremium ? push(true) : router.push("/premium")} last testID="cloud-push-dict" />
      </Section>

      <Section title="Cloud prediction" footer="Offline prediction is always on. Cloud prediction is opt-in and disabled in this build; it will never run in password or sensitive fields.">
        <Row icon="sparkles-outline" title="Cloud prediction" subtitle="Not available in this build"
          right={<Toggle testID="cloud-pred" value={false} onChange={() => setMsg("Cloud prediction arrives in a future build.")} />} last />
      </Section>
    </Screen>
  );
}
