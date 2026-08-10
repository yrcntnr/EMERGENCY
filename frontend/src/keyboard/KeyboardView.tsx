import React, { useState, useCallback } from "react";
import { View, Text, Pressable, StyleSheet, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { KbPalette } from "./kbTheme";
import { qwertyRows, SYMBOLS_1, SYMBOLS_2, NUMERIC, T9_KEYS, T9_KEYS_TR } from "./layouts";
import { EMOJI_CATEGORIES } from "@/src/engine/emoji";
import type { useKeyboardEngine } from "./useKeyboardEngine";
import type { Settings } from "@/src/store/settings";

type Engine = ReturnType<typeof useKeyboardEngine>;

const TOOLBAR_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  language: "globe-outline", emoji: "happy-outline", clipboard: "clipboard-outline",
  voice: "mic-outline", resize: "resize-outline", layout: "grid-outline",
  keysound: "volume-medium-outline", prediction: "bulb-outline", gif: "film-outline",
  sticker: "sparkles-outline", theme: "color-palette-outline", settings: "settings-outline",
  edit: "cut-outline", trends: "trending-up-outline",
};

export function KeyboardView({ engine, palette, settings, onAction, heightScale = 1 }: {
  engine: Engine; palette: KbPalette; settings: Settings;
  onAction?: (a: string) => void; heightScale?: number;
}) {
  const pal = palette;
  const [emojiCat, setEmojiCat] = useState("smileys");
  const [emojiRecent, setEmojiRecent] = useState<string[]>([]);

  const haptic = useCallback((strong?: boolean) => {
    if (settings.vibration === "off") return;
    const map: any = { light: Haptics.ImpactFeedbackStyle.Light, medium: Haptics.ImpactFeedbackStyle.Medium, strong: Haptics.ImpactFeedbackStyle.Heavy };
    Haptics.impactAsync(strong ? Haptics.ImpactFeedbackStyle.Medium : map[settings.vibration]).catch(() => {});
  }, [settings.vibration]);

  const keyH = Math.round(46 * heightScale);
  const rowGap = settings.keySpacing;

  const Key = ({ label, flex = 1, onPress, sub, action, wide, testID, icon }: {
    label?: string; flex?: number; onPress: () => void; sub?: string; action?: boolean; wide?: boolean; testID?: string; icon?: keyof typeof Ionicons.glyphMap;
  }) => (
    <Pressable testID={testID} onPress={() => { haptic(action); onPress(); }}
      style={({ pressed }) => [styles.key, {
        flex, height: keyH, borderRadius: settings.keyRadius,
        backgroundColor: pressed ? pal.pressed : action ? pal.actionKey : pal.keyBackground,
      }]}>
      {icon ? <Ionicons name={icon} size={20} color={action ? pal.actionText : pal.keyText} />
        : <Text style={{ color: action ? pal.actionText : pal.keyText, fontSize: 18 * settings.fontSize, fontWeight: "500" }}>{label}</Text>}
      {sub ? <Text style={{ color: pal.secondaryText, fontSize: 9, marginTop: 1 }}>{sub}</Text> : null}
    </Pressable>
  );

  const commitEmoji = (e: string) => {
    haptic(); engine.commitText(e);
    setEmojiRecent((r) => [e, ...r.filter((x) => x !== e)].slice(0, 24));
  };

  // ---- Suggestion bar --------------------------------------------------
  const SuggestionBar = () => (
    <View style={[styles.sugg, { backgroundColor: pal.suggestionBar }]}>
      {engine.mode === "t9" && engine.t9buf ? (
        <View testID="t9-sequence" style={[styles.seqPill, { backgroundColor: pal.actionKey }]}>
          <Text style={{ color: pal.actionText, fontSize: 12, fontWeight: "800", letterSpacing: 1 }}>⌗ {engine.t9buf}</Text>
        </View>
      ) : null}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ alignItems: "center", paddingHorizontal: 4 }}>
        {engine.suggestions.map((c, i) => (
          <Pressable key={c.word + i} testID={`suggestion-${i}`} onPress={() => { haptic(); engine.selectCandidate(c.word); }}
            style={styles.suggItem}>
            <Text numberOfLines={1} style={{ color: i === 0 ? pal.accent : pal.keyText, fontWeight: i === 0 ? "700" : "500", fontSize: 15 }}>{c.word}</Text>
          </Pressable>
        ))}
        {engine.emojiSuggestions.map((e, i) => (
          <Pressable key={"e" + i} testID={`emoji-sugg-${i}`} onPress={() => commitEmoji(e)} style={styles.suggItem}>
            <Text style={{ fontSize: 18 }}>{e}</Text>
          </Pressable>
        ))}
        {engine.mode === "t9" && engine.t9buf && engine.suggestions.length === 0 ? (
          <Text style={{ color: pal.secondaryText, fontSize: 13, paddingHorizontal: 12 }}>No match — keep typing</Text>
        ) : null}
        {!engine.composing && engine.suggestions.length === 0 ? (
          <Text style={{ color: pal.secondaryText, fontSize: 13, paddingHorizontal: 12 }}>Yharcan</Text>
        ) : null}
      </ScrollView>
    </View>
  );

  // ---- Toolbar ---------------------------------------------------------
  const Toolbar = () => (
    <View style={[styles.toolbar, { backgroundColor: pal.toolbar, borderBottomColor: pal.pressed }]}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingHorizontal: 4, alignItems: "center" }}>
        {settings.toolbar.map((t) => (
          <Pressable key={t} testID={`toolbar-${t}`} onPress={() => {
            haptic();
            if (t === "emoji") engine.setMode(engine.mode === "emoji" ? "qwerty" : "emoji");
            else if (t === "language") engine.switchLang();
            else if (t === "layout") engine.setMode(engine.mode === "t9" ? "qwerty" : "t9");
            else onAction?.(t);
          }} style={styles.toolBtn}>
            <Ionicons name={TOOLBAR_ICONS[t] ?? "ellipse-outline"} size={19} color={pal.keyText} />
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );

  // ---- Bottom row shared ----------------------------------------------
  const BottomRow = ({ leftLabel, leftMode }: { leftLabel: string; leftMode: any }) => (
    <View style={[styles.row, { gap: rowGap }]}>
      <Key testID="key-modeswitch" label={leftLabel} flex={1.4} onPress={() => engine.setMode(leftMode)} />
      <Key testID="key-comma" label="," flex={1} onPress={() => engine.commitText(",")} />
      <Key testID="key-space" label="space" flex={5} onPress={engine.space} />
      <Key testID="key-period" label="." flex={1} onPress={() => engine.commitText(".")} />
      <Key testID="key-enter" icon="return-down-back" flex={1.6} action onPress={engine.enter} />
    </View>
  );

  // ---- Renders per mode ------------------------------------------------
  const renderQwerty = () => {
    const rows = qwertyRows(engine.lang);
    return (
      <>
        {rows.map((r, ri) => (
          <View key={ri} style={[styles.row, { gap: rowGap }]}>
            {ri === rows.length - 1 && (
              <Key testID="key-shift" icon={engine.shift === "caps" ? "lock-closed" : engine.shift === "shift" ? "arrow-up" : "arrow-up-outline"} flex={1.5} action={engine.shift !== "off"} onPress={engine.toggleShift} />
            )}
            {r.map((ch) => (
              <Key key={ch} testID={`key-${ch}`} label={engine.shift === "off" ? ch : ch.toLocaleUpperCase(engine.lang === "tr" ? "tr" : "en")} onPress={() => engine.onLetter(ch)} />
            ))}
            {ri === rows.length - 1 && (
              <Key testID="key-backspace" icon="backspace-outline" flex={1.5} action onPress={engine.backspace} />
            )}
          </View>
        ))}
        <BottomRow leftLabel="?123" leftMode="symbols" />
      </>
    );
  };

  const renderT9 = () => {
    const keysArr = engine.lang === "tr" ? T9_KEYS_TR : T9_KEYS;
    const byDigit: Record<string, string> = {};
    keysArr.forEach((k) => { byDigit[k.digit] = k.letters; });
    return (
      <>
        <View style={[styles.row, { gap: rowGap }]}>
          <Key testID="key-abc" label="ABC" flex={1.4} onPress={() => engine.setMode("qwerty")} />
          <Key testID="key-symbols" label="*#" flex={1} onPress={() => engine.setMode("symbols")} />
          <Key testID="key-backspace" icon="backspace-outline" flex={1.4} action onPress={engine.backspace} />
        </View>
        {[["1", "2", "3"], ["4", "5", "6"], ["7", "8", "9"]].map((trip, ri) => (
          <View key={ri} style={[styles.row, { gap: rowGap }]}>
            {trip.map((d) => (
              <Key key={d} testID={`key-t9-${d}`} label={d} sub={byDigit[d] || (d === "1" ? ".,?!" : undefined)}
                onPress={() => (d === "1" ? engine.commitText(".") : engine.onDigit(d))} />
            ))}
          </View>
        ))}
        <View style={[styles.row, { gap: rowGap }]}>
          <Key testID="key-lang" icon="globe-outline" flex={1} onPress={engine.switchLang} />
          <Key testID="key-t9-0" label="0" sub="space" flex={1} onPress={engine.space} />
          <Key testID="key-enter" icon="return-down-back" flex={1} action onPress={engine.enter} />
        </View>
      </>
    );
  };

  const renderSymbols = (page: string[][], isSecond: boolean) => (
    <>
      {page.map((r, ri) => (
        <View key={ri} style={[styles.row, { gap: rowGap }]}>
          {ri === page.length - 1 && (
            <Key testID="key-symtoggle" label={isSecond ? "?123" : "=\\<"} flex={1.5} onPress={() => engine.setMode(isSecond ? "symbols" : "symbols2")} />
          )}
          {r.map((ch) => <Key key={ch} testID={`key-sym-${ch}`} label={ch} onPress={() => engine.commitText(ch)} />)}
          {ri === page.length - 1 && (
            <Key testID="key-backspace" icon="backspace-outline" flex={1.5} action onPress={engine.backspace} />
          )}
        </View>
      ))}
      <BottomRow leftLabel="ABC" leftMode="qwerty" />
    </>
  );

  const renderNumeric = () => (
    <>
      {NUMERIC.map((r, ri) => (
        <View key={ri} style={[styles.row, { gap: rowGap }]}>
          {r.map((ch) => <Key key={ch} testID={`key-num-${ch}`} label={ch} onPress={() => engine.commitText(ch)} />)}
          {ri === 0 && <Key testID="key-backspace" icon="backspace-outline" onPress={engine.backspace} action />}
          {ri === 1 && <Key testID="key-abc2" label="ABC" onPress={() => engine.setMode("qwerty")} />}
          {ri === 3 && <Key testID="key-enter" icon="return-down-back" onPress={engine.enter} action />}
        </View>
      ))}
    </>
  );

  const renderEmoji = () => {
    const cat = EMOJI_CATEGORIES.find((c) => c.id === emojiCat);
    const list = emojiCat === "recent" ? emojiRecent : cat?.emojis ?? [];
    return (
      <View style={{ height: keyH * 4.4 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexDirection: "row", flexWrap: "wrap", padding: 4 }}>
          {list.length === 0 ? <Text style={{ color: pal.secondaryText, padding: 16 }}>No recent emojis</Text> :
            list.map((e, i) => (
              <Pressable key={e + i} testID={`emoji-${i}`} onPress={() => commitEmoji(e)} style={{ width: "12.5%", alignItems: "center", paddingVertical: 6 }}>
                <Text style={{ fontSize: 24 }}>{e}</Text>
              </Pressable>
            ))}
        </ScrollView>
        <View style={[styles.row, { gap: rowGap }]}>
          <Key testID="key-abc-emoji" label="ABC" flex={1.4} onPress={() => engine.setMode("qwerty")} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flex: 5 }} contentContainerStyle={{ alignItems: "center", gap: 2 }}>
            {EMOJI_CATEGORIES.map((cc) => (
              <Pressable key={cc.id} testID={`emoji-cat-${cc.id}`} onPress={() => setEmojiCat(cc.id)} style={{ padding: 8 }}>
                <Ionicons name={cc.icon as any} size={20} color={emojiCat === cc.id ? pal.accent : pal.secondaryText} />
              </Pressable>
            ))}
          </ScrollView>
          <Key testID="key-backspace" icon="backspace-outline" flex={1.4} action onPress={engine.backspace} />
        </View>
      </View>
    );
  };

  return (
    <View testID="keyboard-view" style={[styles.kb, { backgroundColor: pal.background, paddingBottom: settings.bottomMargin + 6, paddingHorizontal: settings.sideMargin + 4 }]}>
      <SuggestionBar />
      {settings.toolbarEnabled && engine.mode !== "emoji" ? <Toolbar /> : null}
      <View style={{ gap: rowGap }}>
        {engine.mode === "qwerty" && renderQwerty()}
        {engine.mode === "t9" && renderT9()}
        {engine.mode === "symbols" && renderSymbols(SYMBOLS_1, false)}
        {engine.mode === "symbols2" && renderSymbols(SYMBOLS_2, true)}
        {engine.mode === "numeric" && renderNumeric()}
        {engine.mode === "emoji" && renderEmoji()}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  kb: { paddingTop: 4 },
  sugg: { height: 44, flexDirection: "row", alignItems: "center" },
  seqPill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, marginLeft: 8 },
  suggItem: { paddingHorizontal: 14, paddingVertical: 6, maxWidth: 160 },
  toolbar: { height: 40, justifyContent: "center", borderBottomWidth: StyleSheet.hairlineWidth, marginBottom: 4 },
  toolBtn: { width: 38, height: 32, alignItems: "center", justifyContent: "center" },
  row: { flexDirection: "row", justifyContent: "center" },
  key: { alignItems: "center", justifyContent: "center" },
});
