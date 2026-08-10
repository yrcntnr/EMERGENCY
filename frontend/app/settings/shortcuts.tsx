import React, { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet, KeyboardAvoidingView, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Screen, ScreenHeader, Section, Row, Toggle, PrimaryButton } from "@/src/ui/kit";
import { useTheme } from "@/src/theme/ThemeProvider";
import { useSettings } from "@/src/store/settings";
import { usePersonalization } from "@/src/store/personalization";

export default function Shortcuts() {
  const { c } = useTheme();
  const { settings } = useSettings();
  const { shortcuts, addShortcut, updateShortcut, deleteShortcut } = usePersonalization();
  const [trigger, setTrigger] = useState("");
  const [expansion, setExpansion] = useState("");

  const add = () => {
    if (!trigger.trim() || !expansion.trim()) return;
    addShortcut({ trigger: trigger.trim().toLowerCase(), expansion: expansion.trim(), lang: settings.activeLang, enabled: true });
    setTrigger(""); setExpansion("");
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Screen>
        <ScreenHeader title="Text shortcuts" subtitle="Type a trigger, get the phrase" />

        <Section title="New shortcut">
          <View style={{ padding: 14, gap: 10 }}>
            <TextInput testID="sc-trigger" value={trigger} onChangeText={setTrigger} autoCapitalize="none" placeholder="Trigger e.g. brb" placeholderTextColor={c.onSurfaceTertiary}
              style={[s.inp, { backgroundColor: c.surfaceTertiary, color: c.onSurface }]} />
            <TextInput testID="sc-expansion" value={expansion} onChangeText={setExpansion} placeholder="Expansion e.g. Birazdan döneceğim." placeholderTextColor={c.onSurfaceTertiary} multiline
              style={[s.inp, { backgroundColor: c.surfaceTertiary, color: c.onSurface, minHeight: 60, textAlignVertical: "top" }]} />
            <PrimaryButton testID="sc-add" label="Add shortcut" icon="add" onPress={add} />
          </View>
        </Section>

        <Section title={`Your shortcuts (${shortcuts.length})`}>
          {shortcuts.length === 0 ? <Text style={{ color: c.onSurfaceTertiary, padding: 14 }}>No shortcuts yet.</Text> :
            shortcuts.map((sc, i) => (
              <Row key={sc.id} title={sc.trigger} subtitle={sc.expansion} last={i === shortcuts.length - 1} testID={`sc-item-${sc.id}`}
                right={<View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                  <Toggle testID={`sc-toggle-${sc.id}`} value={sc.enabled} onChange={(v) => updateShortcut(sc.id, { enabled: v })} />
                  <Pressable testID={`sc-del-${sc.id}`} onPress={() => deleteShortcut(sc.id)} hitSlop={8}><Ionicons name="trash-outline" size={20} color={c.onSurfaceTertiary} /></Pressable>
                </View>} />
            ))}
        </Section>
      </Screen>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({ inp: { borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15 } });
