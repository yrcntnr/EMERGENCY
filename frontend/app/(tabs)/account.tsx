import React, { useState } from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Screen, Section, Row, PrimaryButton } from "@/src/ui/kit";
import { useTheme } from "@/src/theme/ThemeProvider";
import { useAuth } from "@/src/store/auth";
import { usePersonalization } from "@/src/store/personalization";
import { api, safe } from "@/src/api/client";

export default function Account() {
  const { c } = useTheme();
  const router = useRouter();
  const { user, entitlement, isPremium, token, loginWithGoogle, logout, refresh } = useAuth();
  const { p } = usePersonalization();
  const [syncing, setSyncing] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const guest = !user || user.is_guest;

  const doSync = async () => {
    setSyncing(true);
    const res = await safe("/sync/push", { method: "POST", token, body: { settings: {}, consent: false } });
    setSyncing(false);
    setMsg(res ? "Settings synced to cloud." : "Sync unavailable — working offline.");
    setTimeout(() => setMsg(null), 2500);
  };

  const doDelete = async () => {
    await safe("/account", { method: "DELETE", token });
    await logout();
    router.replace("/onboarding");
  };

  return (
    <Screen>
      <Text style={[s.title, { color: c.onSurface }]}>Account</Text>

      <View style={[s.profile, { backgroundColor: c.surfaceSecondary, borderColor: c.border }]}>
        {user?.picture ? (
          <Image source={{ uri: user.picture }} style={s.avatar} />
        ) : (
          <View style={[s.avatar, { backgroundColor: c.brandTertiary, alignItems: "center", justifyContent: "center" }]}>
            <Ionicons name="person" size={30} color={c.onBrandTertiary} />
          </View>
        )}
        <View style={{ flex: 1 }}>
          <Text style={{ color: c.onSurface, fontSize: 18, fontWeight: "800" }}>{guest ? "Guest" : user?.name}</Text>
          <Text style={{ color: c.onSurfaceTertiary, fontSize: 13 }}>{guest ? "Signed in as guest" : user?.email}</Text>
          <View style={[s.tier, { backgroundColor: isPremium ? c.brand : c.brandSecondary }]}>
            <Ionicons name={isPremium ? "star" : "star-outline"} size={12} color={isPremium ? c.onBrand : c.brand} />
            <Text style={{ color: isPremium ? c.onBrand : c.brand, fontWeight: "700", fontSize: 11, marginLeft: 4 }}>{isPremium ? `Premium · ${entitlement?.plan}` : "Free plan"}</Text>
          </View>
        </View>
      </View>

      {guest ? (
        <View style={{ marginBottom: 16 }}>
          <PrimaryButton icon="logo-google" label="Sign in with Google" testID="account-google" onPress={loginWithGoogle} />
          <Text style={{ color: c.onSurfaceTertiary, fontSize: 12, textAlign: "center", marginTop: 8 }}>Sign in to sync across devices. Your local words & settings are preserved.</Text>
        </View>
      ) : null}

      {msg ? <View style={[s.msg, { backgroundColor: c.brandSecondary }]}><Text style={{ color: c.onBrandSecondary, fontWeight: "600" }}>{msg}</Text></View> : null}

      <Section title="Subscription">
        <Row icon="star-outline" title="Premium" subtitle={isPremium ? "Manage your plan" : "Upgrade for more features"} onPress={() => router.push("/premium")} testID="account-premium" last />
      </Section>

      <Section title="Cloud & data" footer={`Local words: ${p.userWords.length} · Learned: ${Object.keys(p.learned).length}`}>
        <Row icon="cloud-upload-outline" title="Sync now" subtitle={guest ? "Sign in to enable cloud sync" : "Push settings to cloud"} onPress={guest ? undefined : doSync} right={syncing ? <Ionicons name="sync" size={18} color={c.brand} /> : undefined} testID="account-sync" />
        <Row icon="construct-outline" title="Rebuild language data" subtitle="Validate & re-index dictionaries" onPress={() => router.push("/settings/rebuild")} testID="account-rebuild" />
        <Row icon="shield-checkmark-outline" title="Privacy controls" onPress={() => router.push("/settings/privacy")} testID="account-privacy" last />
      </Section>

      <Section title="Session">
        {!guest ? <Row icon="log-out-outline" title="Log out" onPress={logout} testID="account-logout" /> : null}
        <Row icon="trash-outline" title="Delete account & data" subtitle="Removes cloud data permanently" onPress={doDelete} tint={c.error + "22"} testID="account-delete" last />
      </Section>
    </Screen>
  );
}

const s = StyleSheet.create({
  title: { fontSize: 24, fontWeight: "800", letterSpacing: -0.5, marginBottom: 16 },
  profile: { flexDirection: "row", alignItems: "center", gap: 14, padding: 16, borderRadius: 20, borderWidth: 1, marginBottom: 16 },
  avatar: { width: 60, height: 60, borderRadius: 30 },
  tier: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, marginTop: 8 },
  msg: { padding: 12, borderRadius: 12, marginBottom: 16 },
});
