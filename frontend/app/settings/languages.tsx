import React, { useEffect, useState } from "react";
import { View, Text } from "react-native";
import { Screen, ScreenHeader, Section, Row, Toggle, Segmented } from "@/src/ui/kit";
import { useSettings } from "@/src/store/settings";
import { useAuth } from "@/src/store/auth";
import { useTheme } from "@/src/theme/ThemeProvider";
import { safe } from "@/src/api/client";
import type { LangCode } from "@/src/engine/types";

interface Lang { code: string; name: string; native: string; layouts: string[]; has_t9: boolean; has_dictionary: boolean; }

export default function Languages() {
  const { settings: st, update } = useSettings();
  const { token } = useAuth();
  const { c } = useTheme();
  const [langs, setLangs] = useState<Lang[]>([]);

  useEffect(() => { (async () => { setLangs((await safe<Lang[]>("/languages", { token })) ?? []); })(); }, []);

  const toggle = (code: string) => {
    const en = st.enabledLangs.includes(code as LangCode);
    if (en && st.enabledLangs.length === 1) return;
    update({ enabledLangs: en ? st.enabledLangs.filter((l) => l !== code) : [...st.enabledLangs, code as LangCode] });
    safe("/analytics/event", { method: "POST", token, body: { event: "language_added", props: { code } } });
  };

  const enabled = langs.filter((l) => st.enabledLangs.includes(l.code as LangCode));
  const available = langs.filter((l) => !st.enabledLangs.includes(l.code as LangCode));

  return (
    <Screen>
      <ScreenHeader title="Languages" subtitle="Manage keyboards & dictionaries" />

      <Section title="Active language">
        <Row title="Type in" last right={<Segmented testID="seg-activelang" value={st.activeLang}
          options={enabled.filter((l) => l.has_dictionary).map((l) => ({ label: l.native, value: l.code as LangCode }))}
          onChange={(v) => update({ activeLang: v })} />} />
      </Section>

      <Section title="Enabled" footer="Turkish and English include full offline dictionaries, T9 and prediction.">
        {enabled.map((l, i) => (
          <Row key={l.code} icon="checkmark-circle" title={l.native} subtitle={`${l.name} · ${l.has_t9 ? "QWERTY + T9" : "QWERTY"}${l.has_dictionary ? " · dictionary" : ""}`}
            last={i === enabled.length - 1} tint={c.brandTertiary}
            right={<Toggle testID={`lang-${l.code}`} value onChange={() => toggle(l.code)} />} />
        ))}
      </Section>

      {available.length ? (
        <Section title="Add language" footer="Additional languages use the shared engine; deep dictionaries arrive in later builds.">
          {available.map((l, i) => (
            <Row key={l.code} icon="add-circle-outline" title={l.native} subtitle={l.name} last={i === available.length - 1}
              right={<Toggle testID={`lang-${l.code}`} value={false} onChange={() => toggle(l.code)} />} />
          ))}
        </Section>
      ) : null}
    </Screen>
  );
}
