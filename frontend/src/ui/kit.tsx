import React from "react";
import {
  View, Text, StyleSheet, Pressable, ScrollView, Switch, ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import { useTheme } from "@/src/theme/ThemeProvider";

export function Screen({ children, scroll = true, style }: { children: React.ReactNode; scroll?: boolean; style?: ViewStyle }) {
  const { c } = useTheme();
  const Body = scroll ? ScrollView : View;
  return (
    <SafeAreaView edges={["top", "left", "right"]} style={[{ flex: 1, backgroundColor: c.surface }]}>
      <Body
        style={{ flex: 1 }}
        contentContainerStyle={scroll ? [{ padding: 16, paddingBottom: 48 }, style] : undefined}
        showsVerticalScrollIndicator={false}
      >
        {children}
      </Body>
    </SafeAreaView>
  );
}

export function ScreenHeader({ title, subtitle, right, back = true }: { title: string; subtitle?: string; right?: React.ReactNode; back?: boolean }) {
  const { c } = useTheme();
  const router = useRouter();
  return (
    <View style={s.header}>
      {back && (
        <Pressable testID="header-back-btn" onPress={() => router.back()} style={[s.backBtn, { backgroundColor: c.surfaceSecondary }]} hitSlop={8}>
          <Ionicons name="chevron-back" size={22} color={c.onSurface} />
        </Pressable>
      )}
      <View style={{ flex: 1 }}>
        <Text style={[s.hTitle, { color: c.onSurface }]}>{title}</Text>
        {subtitle ? <Text style={[s.hSub, { color: c.onSurfaceTertiary }]}>{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  );
}

export function Section({ title, children, footer }: { title?: string; children: React.ReactNode; footer?: string }) {
  const { c } = useTheme();
  return (
    <View style={{ marginBottom: 16 }}>
      {title ? <Text style={[s.secTitle, { color: c.onSurfaceTertiary }]}>{title.toUpperCase()}</Text> : null}
      <View style={[s.card, { backgroundColor: c.surfaceSecondary, borderColor: c.border }]}>{children}</View>
      {footer ? <Text style={[s.footer, { color: c.onSurfaceTertiary }]}>{footer}</Text> : null}
    </View>
  );
}

export function Row({ icon, title, subtitle, right, onPress, testID, last, tint }: {
  icon?: keyof typeof Ionicons.glyphMap; title: string; subtitle?: string;
  right?: React.ReactNode; onPress?: () => void; testID?: string; last?: boolean; tint?: string;
}) {
  const { c } = useTheme();
  return (
    <Pressable testID={testID} onPress={onPress} disabled={!onPress}
      style={({ pressed }) => [s.row, { borderBottomColor: c.border, borderBottomWidth: last ? 0 : StyleSheet.hairlineWidth, opacity: pressed && onPress ? 0.6 : 1 }]}>
      {icon ? (
        <View style={[s.iconBox, { backgroundColor: tint ?? c.brandTertiary }]}>
          <Ionicons name={icon} size={19} color={c.onBrandTertiary} />
        </View>
      ) : null}
      <View style={{ flex: 1 }}>
        <Text style={[s.rowTitle, { color: c.onSurface }]}>{title}</Text>
        {subtitle ? <Text style={[s.rowSub, { color: c.onSurfaceTertiary }]}>{subtitle}</Text> : null}
      </View>
      {right ?? (onPress ? <Ionicons name="chevron-forward" size={18} color={c.onSurfaceTertiary} /> : null)}
    </Pressable>
  );
}

export function Toggle({ value, onChange, testID }: { value: boolean; onChange: (v: boolean) => void; testID?: string }) {
  const { c } = useTheme();
  return (
    <Switch
      testID={testID}
      value={value}
      onValueChange={(v) => { Haptics.selectionAsync().catch(() => {}); onChange(v); }}
      trackColor={{ true: c.brand, false: c.surfaceTertiary }}
      thumbColor="#fff"
    />
  );
}

export function Segmented<T extends string | number>({ options, value, onChange, testID }: {
  options: { label: string; value: T }[]; value: T; onChange: (v: T) => void; testID?: string;
}) {
  const { c } = useTheme();
  return (
    <View testID={testID} style={[s.seg, { backgroundColor: c.surfaceTertiary }]}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable key={String(o.value)} testID={`${testID}-${o.value}`} onPress={() => { Haptics.selectionAsync().catch(() => {}); onChange(o.value); }}
            style={[s.segItem, active && { backgroundColor: c.brand }]}>
            <Text style={[s.segText, { color: active ? c.onBrand : c.onSurfaceSecondary }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Chips({ items, value, onChange, testID }: { items: { label: string; value: string }[]; value: string; onChange: (v: string) => void; testID?: string }) {
  const { c } = useTheme();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} testID={testID}
      contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }} style={{ height: 56 }}>
      {items.map((it) => {
        const active = it.value === value;
        return (
          <Pressable key={it.value} testID={`chip-${it.value}`} onPress={() => onChange(it.value)}
            style={[s.chip, { backgroundColor: active ? c.brand : c.surfaceSecondary, borderColor: active ? c.brand : c.border }]}>
            <Text style={{ color: active ? c.onBrand : c.onSurface, fontWeight: "600", fontSize: 13 }}>{it.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export function PrimaryButton({ label, onPress, testID, disabled, icon }: { label: string; onPress: () => void; testID?: string; disabled?: boolean; icon?: keyof typeof Ionicons.glyphMap }) {
  const { c } = useTheme();
  return (
    <Pressable testID={testID} onPress={onPress} disabled={disabled}
      style={({ pressed }) => [s.btn, { backgroundColor: c.brand, opacity: disabled ? 0.5 : pressed ? 0.85 : 1 }]}>
      {icon ? <Ionicons name={icon} size={18} color={c.onBrand} style={{ marginRight: 8 }} /> : null}
      <Text style={[s.btnText, { color: c.onBrand }]}>{label}</Text>
    </Pressable>
  );
}

export function GhostButton({ label, onPress, testID }: { label: string; onPress: () => void; testID?: string }) {
  const { c } = useTheme();
  return (
    <Pressable testID={testID} onPress={onPress} style={({ pressed }) => [s.btn, { backgroundColor: c.surfaceSecondary, borderWidth: 1, borderColor: c.border, opacity: pressed ? 0.8 : 1 }]}>
      <Text style={[s.btnText, { color: c.onSurface }]}>{label}</Text>
    </Pressable>
  );
}

export function Stepper({ value, min, max, step, onChange, format }: { value: number; min: number; max: number; step: number; onChange: (v: number) => void; format?: (v: number) => string }) {
  const { c } = useTheme();
  const clamp = (v: number) => Math.max(min, Math.min(max, Math.round(v * 100) / 100));
  return (
    <View style={s.stepper}>
      <Pressable testID="stepper-dec" onPress={() => onChange(clamp(value - step))} style={[s.stepBtn, { backgroundColor: c.surfaceTertiary }]}>
        <Ionicons name="remove" size={18} color={c.onSurface} />
      </Pressable>
      <Text style={[s.stepVal, { color: c.onSurface }]}>{format ? format(value) : value}</Text>
      <Pressable testID="stepper-inc" onPress={() => onChange(clamp(value + step))} style={[s.stepBtn, { backgroundColor: c.surfaceTertiary }]}>
        <Ionicons name="add" size={18} color={c.onSurface} />
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 16 },
  backBtn: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  hTitle: { fontSize: 24, fontWeight: "800", letterSpacing: -0.5 },
  hSub: { fontSize: 13, marginTop: 2 },
  secTitle: { fontSize: 11, fontWeight: "700", letterSpacing: 0.6, marginBottom: 8, marginLeft: 4 },
  card: { borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, overflow: "hidden" },
  footer: { fontSize: 12, marginTop: 8, marginLeft: 4, lineHeight: 16 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 14, paddingVertical: 13, minHeight: 56 },
  iconBox: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  rowTitle: { fontSize: 15, fontWeight: "600" },
  rowSub: { fontSize: 12, marginTop: 2 },
  seg: { flexDirection: "row", borderRadius: 12, padding: 3, gap: 3 },
  segItem: { flex: 1, paddingVertical: 8, borderRadius: 9, alignItems: "center" },
  segText: { fontSize: 13, fontWeight: "600" },
  chip: { height: 36, paddingHorizontal: 16, borderRadius: 999, alignItems: "center", justifyContent: "center", borderWidth: 1, flexShrink: 0 },
  btn: { flexDirection: "row", height: 52, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  btnText: { fontSize: 16, fontWeight: "700" },
  stepper: { flexDirection: "row", alignItems: "center", gap: 12 },
  stepBtn: { width: 34, height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  stepVal: { fontSize: 15, fontWeight: "700", minWidth: 56, textAlign: "center" },
});
