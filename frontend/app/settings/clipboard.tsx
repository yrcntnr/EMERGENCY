import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import { Screen, ScreenHeader, Section, GhostButton } from "@/src/ui/kit";
import { useTheme } from "@/src/theme/ThemeProvider";
import { usePersonalization } from "@/src/store/personalization";

export default function ClipboardScreen() {
  const { c } = useTheme();
  const { clipboard, pinClip, deleteClip, clearClips, addClip } = usePersonalization();

  const grab = async () => { const t = await Clipboard.getStringAsync(); if (t) addClip(t); };

  return (
    <Screen>
      <ScreenHeader title="Clipboard" subtitle="Recent & pinned items" />

      <View style={{ flexDirection: "row", gap: 10, marginBottom: 16 }}>
        <View style={{ flex: 1 }}><GhostButton testID="clip-grab" label="Add current clipboard" onPress={grab} /></View>
        <View style={{ flex: 1 }}><GhostButton testID="clip-clear" label="Clear unpinned" onPress={clearClips} /></View>
      </View>

      <Text style={{ color: c.onSurfaceTertiary, fontSize: 12, marginBottom: 12, marginLeft: 4 }}>Unpinned items expire automatically after 24 hours for your privacy.</Text>

      {clipboard.length === 0 ? (
        <View style={{ alignItems: "center", padding: 40 }}>
          <Ionicons name="clipboard-outline" size={44} color={c.onSurfaceTertiary} />
          <Text style={{ color: c.onSurfaceTertiary, marginTop: 12 }}>Nothing saved yet</Text>
        </View>
      ) : (
        <Section>
          {clipboard.map((it, i) => (
            <View key={it.id} testID={`clip-item-${it.id}`} style={[s.item, { borderBottomColor: c.border, borderBottomWidth: i === clipboard.length - 1 ? 0 : StyleSheet.hairlineWidth }]}>
              <Pressable style={{ flex: 1 }} onPress={() => Clipboard.setStringAsync(it.text)}>
                <Text numberOfLines={2} style={{ color: c.onSurface, fontSize: 14 }}>{it.text}</Text>
              </Pressable>
              <Pressable testID={`clip-pin-${it.id}`} onPress={() => pinClip(it.id)} hitSlop={8} style={{ padding: 4 }}>
                <Ionicons name={it.pinned ? "pin" : "pin-outline"} size={19} color={it.pinned ? c.brand : c.onSurfaceTertiary} />
              </Pressable>
              <Pressable testID={`clip-del-${it.id}`} onPress={() => deleteClip(it.id)} hitSlop={8} style={{ padding: 4 }}>
                <Ionicons name="close-circle" size={20} color={c.onSurfaceTertiary} />
              </Pressable>
            </View>
          ))}
        </Section>
      )}
    </Screen>
  );
}

const s = StyleSheet.create({ item: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 14, paddingVertical: 12 } });
