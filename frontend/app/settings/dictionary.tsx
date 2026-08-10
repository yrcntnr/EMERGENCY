import React, { useMemo, useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Screen, ScreenHeader, Section, Row } from "@/src/ui/kit";
import { useTheme } from "@/src/theme/ThemeProvider";
import { useSettings } from "@/src/store/settings";
import { usePersonalization } from "@/src/store/personalization";
import { wordToDigits } from "@/src/engine";

export default function Dictionary() {
  const { c } = useTheme();
  const { settings } = useSettings();
  const { p, addWord, removeWord } = usePersonalization();
  const [word, setWord] = useState("");
  const [q, setQ] = useState("");

  const learnedWords = useMemo(() => Object.keys(p.learned).sort((a, b) => p.learned[b] - p.learned[a]), [p.learned]);
  const all = useMemo(() => {
    const set = new Map<string, { word: string; kind: string; digits: string }>();
    p.userWords.forEach((u) => set.set(u.word, { word: u.word, kind: "custom", digits: wordToDigits(u.word) }));
    learnedWords.forEach((w) => { if (!set.has(w)) set.set(w, { word: w, kind: `learned ×${p.learned[w]}`, digits: wordToDigits(w) }); });
    let arr = Array.from(set.values());
    if (q) arr = arr.filter((x) => x.word.toLowerCase().includes(q.toLowerCase()));
    return arr;
  }, [p.userWords, learnedWords, q]);

  const add = () => { if (word.trim()) { addWord(word.trim().toLowerCase(), settings.activeLang); setWord(""); } };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Screen>
        <ScreenHeader title="Dictionary" subtitle={`${all.length} personal words`} />

        <View style={[s.addBar, { backgroundColor: c.surfaceSecondary, borderColor: c.border }]}>
          <TextInput testID="dict-input" value={word} onChangeText={setWord} placeholder="Add a word" placeholderTextColor={c.onSurfaceTertiary}
            autoCapitalize="none" onSubmitEditing={add} style={{ flex: 1, color: c.onSurface, fontSize: 16, padding: 0 }} />
          <Pressable testID="dict-add" onPress={add} style={[s.addBtn, { backgroundColor: c.brand }]}>
            <Ionicons name="add" size={22} color={c.onBrand} />
          </Pressable>
        </View>

        <View style={[s.addBar, { backgroundColor: c.surfaceSecondary, borderColor: c.border, marginTop: 10 }]}>
          <Ionicons name="search" size={18} color={c.onSurfaceTertiary} />
          <TextInput testID="dict-search" value={q} onChangeText={setQ} placeholder="Search" placeholderTextColor={c.onSurfaceTertiary}
            autoCapitalize="none" style={{ flex: 1, color: c.onSurface, fontSize: 15, padding: 0, marginLeft: 8 }} />
        </View>

        <View style={{ height: 16 }} />
        {all.length === 0 ? (
          <Text style={{ color: c.onSurfaceTertiary, textAlign: "center", marginTop: 24 }}>No words yet. Add custom words or type in the testbed to teach the engine.</Text>
        ) : (
          <Section>
            {all.map((x, i) => (
              <Row key={x.word} title={x.word} subtitle={`${x.kind} · T9 ${x.digits}`} last={i === all.length - 1}
                testID={`dict-word-${x.word}`}
                right={<Pressable testID={`dict-del-${x.word}`} onPress={() => removeWord(x.word)} hitSlop={8}><Ionicons name="close-circle" size={22} color={c.onSurfaceTertiary} /></Pressable>} />
            ))}
          </Section>
        )}
      </Screen>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  addBar: { flexDirection: "row", alignItems: "center", borderRadius: 14, borderWidth: 1, paddingHorizontal: 14, height: 50 },
  addBtn: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center", marginLeft: 8 },
});
