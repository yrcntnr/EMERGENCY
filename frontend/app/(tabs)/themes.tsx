import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Pressable, ActivityIndicator, TextInput } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Screen, Chips } from "@/src/ui/kit";
import { useTheme } from "@/src/theme/ThemeProvider";
import { useSettings } from "@/src/store/settings";
import { usePersonalization } from "@/src/store/personalization";
import { useAuth } from "@/src/store/auth";
import { safe } from "@/src/api/client";
import { resolveKbTheme } from "@/src/keyboard/kbTheme";

interface Theme { theme_id: string; name: string; category: string; premium: boolean; featured: boolean; downloads: number; palette: any; }

export default function Themes() {
  const { c } = useTheme();
  const router = useRouter();
  const { settings, update } = useSettings();
  const { installedThemes, installTheme } = usePersonalization();
  const { isPremium, token } = useAuth();
  const [themes, setThemes] = useState<Theme[]>([]);
  const [cat, setCat] = useState("all");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async (category: string, query: string) => {
    setLoading(true);
    const params = new URLSearchParams();
    if (category !== "all" && category !== "my") params.set("category", category);
    if (query) params.set("q", query);
    const data = await safe<Theme[]>(`/themes?${params.toString()}`, { token });
    setThemes(data ?? []);
    setLoading(false);
  };

  useEffect(() => { load(cat, q); }, [cat]);
  useEffect(() => { const t = setTimeout(() => load(cat, q), 300); return () => clearTimeout(t); }, [q]);

  const chips = [
    { label: "All", value: "all" }, { label: "Featured", value: "featured" },
    { label: "Free", value: "free" }, { label: "Premium", value: "premium" },
    { label: "Dark", value: "dark" }, { label: "Nature", value: "nature" },
    { label: "Vibrant", value: "vibrant" }, { label: "Minimal", value: "minimal" },
    { label: "Neon", value: "neon" }, { label: "My themes", value: "my" },
  ];

  let list = themes;
  if (cat === "free") list = themes.filter((t) => !t.premium);
  if (cat === "premium") list = themes.filter((t) => t.premium);
  if (cat === "my") list = themes.filter((t) => installedThemes.includes(t.theme_id));

  const apply = (t: Theme) => {
    if (t.premium && !isPremium) { router.push("/premium"); return; }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    if (!installedThemes.includes(t.theme_id)) installTheme(t.theme_id);
    update({ activeThemeId: t.theme_id });
  };

  return (
    <Screen scroll={false}>
      <View style={{ paddingHorizontal: 16, paddingTop: 8 }}>
        <Text style={[s.title, { color: c.onSurface }]}>Theme store</Text>
        <View style={[s.search, { backgroundColor: c.surfaceSecondary, borderColor: c.border }]}>
          <Ionicons name="search" size={18} color={c.onSurfaceTertiary} />
          <TextInput testID="theme-search" value={q} onChangeText={setQ} placeholder="Search themes" placeholderTextColor={c.onSurfaceTertiary}
            style={{ flex: 1, color: c.onSurface, fontSize: 15, padding: 0 }} />
        </View>
      </View>
      <Chips items={chips} value={cat} onChange={setCat} testID="theme-chips" />

      {loading ? (
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}><ActivityIndicator color={c.brand} /></View>
      ) : list.length === 0 ? (
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 40 }}>
          <Ionicons name="color-palette-outline" size={48} color={c.onSurfaceTertiary} />
          <Text style={{ color: c.onSurfaceTertiary, marginTop: 12 }}>No themes found</Text>
        </View>
      ) : (
        <View style={s.grid}>
          {list.map((t) => {
            const pal = resolveKbTheme(t.theme_id);
            const active = settings.activeThemeId === t.theme_id;
            const installed = installedThemes.includes(t.theme_id);
            const locked = t.premium && !isPremium;
            return (
              <View key={t.theme_id} testID={`theme-card-${t.theme_id}`} style={[s.card, { backgroundColor: c.surfaceSecondary, borderColor: active ? c.brand : c.border, borderWidth: active ? 2 : 1 }]}>
                <View style={[s.preview, { backgroundColor: pal.background }]}>
                  <View style={s.pRow}>{["Q", "W", "E"].map((k) => <View key={k} style={[s.pKey, { backgroundColor: pal.keyBackground }]}><Text style={{ color: pal.keyText, fontSize: 10 }}>{k}</Text></View>)}</View>
                  <View style={s.pRow}><View style={[s.pKey, { flex: 3, backgroundColor: pal.spacebar }]} /><View style={[s.pKey, { backgroundColor: pal.accent }]} /></View>
                  {t.premium ? <View style={[s.lock, { backgroundColor: c.warning }]}><Ionicons name={locked ? "lock-closed" : "star"} size={11} color="#332700" /></View> : null}
                </View>
                <View style={{ padding: 10 }}>
                  <Text style={{ color: c.onSurface, fontWeight: "700", fontSize: 14 }} numberOfLines={1}>{t.name}</Text>
                  <Text style={{ color: c.onSurfaceTertiary, fontSize: 11, marginBottom: 8 }}>{t.premium ? "Premium" : "Free"} · {(t.downloads / 1000).toFixed(1)}k</Text>
                  <Pressable testID={`theme-apply-${t.theme_id}`} onPress={() => apply(t)}
                    style={[s.applyBtn, { backgroundColor: active ? c.surfaceTertiary : locked ? c.surfaceTertiary : c.brand }]}>
                    <Text style={{ color: active ? c.onSurface : locked ? c.onSurfaceTertiary : c.onBrand, fontWeight: "700", fontSize: 13 }}>
                      {active ? "Applied" : locked ? "Unlock" : installed ? "Apply" : "Download"}
                    </Text>
                  </Pressable>
                </View>
              </View>
            );
          })}
        </View>
      )}
    </Screen>
  );
}

const s = StyleSheet.create({
  title: { fontSize: 24, fontWeight: "800", letterSpacing: -0.5, marginBottom: 12 },
  search: { flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 14, borderWidth: 1, paddingHorizontal: 12, height: 46 },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", paddingHorizontal: 16, paddingTop: 8, gap: 0 },
  card: { width: "48.5%", borderRadius: 18, overflow: "hidden", marginBottom: 14 },
  preview: { height: 100, padding: 10, justifyContent: "flex-end", gap: 5 },
  pRow: { flexDirection: "row", gap: 5 },
  pKey: { flex: 1, height: 20, borderRadius: 5, alignItems: "center", justifyContent: "center" },
  lock: { position: "absolute", top: 8, right: 8, width: 22, height: 22, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  applyBtn: { height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center" },
});
