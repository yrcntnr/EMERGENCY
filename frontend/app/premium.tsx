import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Pressable, ScrollView, ActivityIndicator, Linking } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { ScreenHeader, PrimaryButton } from "@/src/ui/kit";
import { useTheme } from "@/src/theme/ThemeProvider";
import { useAuth } from "@/src/store/auth";
import { api, safe } from "@/src/api/client";

interface Product { product_id: string; plan: string; title: string; price: string; period: string; badge: string | null; }

const BENEFITS: [keyof typeof Ionicons.glyphMap, string, string][] = [
  ["ban-outline", "Ad-free", "Never see an ad again"],
  ["color-palette-outline", "All premium themes", "Unlock the full theme store"],
  ["cloud-done-outline", "Cloud dictionary", "Sync your words everywhere"],
  ["sparkles-outline", "Advanced personalization", "Deeper learning & tuning"],
  ["server-outline", "Expanded theme storage", "Keep 100+ downloaded themes"],
  ["flash-outline", "Priority features", "Get new features first"],
];

export default function Premium() {
  const { c } = useTheme();
  const { token, entitlement, isPremium, refresh } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [selected, setSelected] = useState("yharcan_premium_yearly");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const p = await safe<Product[]>("/premium/products", { token });
      setProducts(p ?? []); setLoading(false);
      safe("/analytics/event", { method: "POST", token, body: { event: "premium_opened" } });
    })();
  }, []);

  const purchase = async () => {
    setBusy(true);
    await safe("/analytics/event", { method: "POST", token, body: { event: "purchase_started", props: { product: selected } } });
    try {
      await api("/premium/purchase", { method: "POST", token, body: { product_id: selected, simulation: true } });
      await refresh();
      await safe("/analytics/event", { method: "POST", token, body: { event: "purchase_completed" } });
      setMsg("Premium activated (test purchase).");
    } catch {
      setMsg("Purchase could not be verified. Premium not granted.");
    }
    setBusy(false);
    setTimeout(() => setMsg(null), 3000);
  };

  const restore = async () => {
    setBusy(true);
    const res = await safe<any>("/premium/restore", { method: "POST", token });
    await refresh();
    setBusy(false);
    setMsg(res?.restored ? "Purchase restored." : "No previous purchase found.");
    setTimeout(() => setMsg(null), 3000);
  };

  const cancel = async () => {
    setBusy(true);
    await safe("/premium/cancel", { method: "POST", token });
    await refresh();
    setBusy(false);
    setMsg("Subscription cancelled.");
    setTimeout(() => setMsg(null), 3000);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.surface }} edges={["top"]}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Premium" />
        <View style={[s.hero, { backgroundColor: c.brand }]}>
          <Ionicons name="star" size={34} color={c.onBrand} />
          <Text style={{ color: c.onBrand, fontSize: 24, fontWeight: "800", marginTop: 8 }}>Yharcan Premium</Text>
          <Text style={{ color: c.onBrand, opacity: 0.85, fontSize: 14, marginTop: 4, textAlign: "center" }}>
            {isPremium ? `Active · ${entitlement?.plan} plan` : "Unlock everything the keyboard can do"}
          </Text>
        </View>

        {msg ? <View style={[s.msg, { backgroundColor: c.brandSecondary }]}><Text style={{ color: c.onBrandSecondary, fontWeight: "600", textAlign: "center" }}>{msg}</Text></View> : null}

        <View style={{ marginVertical: 16 }}>
          {BENEFITS.map(([icon, t, d]) => (
            <View key={t} style={s.benefit}>
              <View style={[s.bIcon, { backgroundColor: c.brandTertiary }]}><Ionicons name={icon} size={18} color={c.onBrandTertiary} /></View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: c.onSurface, fontWeight: "700", fontSize: 15 }}>{t}</Text>
                <Text style={{ color: c.onSurfaceTertiary, fontSize: 12 }}>{d}</Text>
              </View>
              {isPremium ? <Ionicons name="checkmark-circle" size={20} color={c.success} /> : null}
            </View>
          ))}
        </View>

        {loading ? <ActivityIndicator color={c.brand} /> : !isPremium ? (
          <View style={{ gap: 10 }}>
            {products.map((pr) => {
              const on = selected === pr.product_id;
              return (
                <Pressable key={pr.product_id} testID={`plan-${pr.plan}`} onPress={() => setSelected(pr.product_id)}
                  style={[s.plan, { backgroundColor: c.surfaceSecondary, borderColor: on ? c.brand : c.border, borderWidth: on ? 2 : 1 }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: c.onSurface, fontWeight: "800", fontSize: 16 }}>{pr.title}</Text>
                    {pr.badge ? <Text style={{ color: c.brand, fontSize: 12, fontWeight: "700", marginTop: 2 }}>{pr.badge}</Text> : null}
                  </View>
                  <Text style={{ color: c.onSurface, fontWeight: "800", fontSize: 16 }}>{pr.price}<Text style={{ color: c.onSurfaceTertiary, fontSize: 12, fontWeight: "500" }}>/{pr.period}</Text></Text>
                  <Ionicons name={on ? "radio-button-on" : "radio-button-off"} size={22} color={on ? c.brand : c.onSurfaceTertiary} style={{ marginLeft: 10 }} />
                </Pressable>
              );
            })}
          </View>
        ) : null}
      </ScrollView>

      <View style={{ padding: 16, paddingTop: 8, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.border }}>
        {!isPremium ? (
          <>
            <PrimaryButton testID="subscribe-btn" label={busy ? "Processing…" : "Subscribe (test)"} onPress={purchase} disabled={busy} />
            <View style={s.linksRow}>
              <Pressable testID="restore-btn" onPress={restore}><Text style={{ color: c.brand, fontWeight: "600" }}>Restore purchases</Text></Pressable>
              <Text style={{ color: c.border }}>·</Text>
              <Pressable onPress={() => Linking.openURL("https://example.com/terms")}><Text style={{ color: c.onSurfaceTertiary }}>Terms</Text></Pressable>
              <Text style={{ color: c.border }}>·</Text>
              <Pressable onPress={() => Linking.openURL("https://example.com/privacy")}><Text style={{ color: c.onSurfaceTertiary }}>Privacy</Text></Pressable>
            </View>
            <Text style={{ color: c.onSurfaceTertiary, fontSize: 11, textAlign: "center", marginTop: 8 }}>Test purchases only. Google Play Billing connects in a later build.</Text>
          </>
        ) : (
          <Pressable testID="cancel-btn" onPress={cancel} style={[s.cancel, { borderColor: c.border }]}><Text style={{ color: c.error, fontWeight: "700" }}>Cancel subscription</Text></Pressable>
        )}
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  hero: { borderRadius: 24, padding: 24, alignItems: "center" },
  msg: { padding: 12, borderRadius: 12, marginTop: 12 },
  benefit: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 14 },
  bIcon: { width: 38, height: 38, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  plan: { flexDirection: "row", alignItems: "center", padding: 16, borderRadius: 16 },
  linksRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, marginTop: 14 },
  cancel: { height: 50, borderRadius: 14, borderWidth: 1, alignItems: "center", justifyContent: "center" },
});
