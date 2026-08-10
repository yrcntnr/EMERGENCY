// Keyboard visual themes — mirrored locally so the keyboard renders fully
// OFFLINE (matches the backend seed). Theme engine is shared by the testbed
// today and the native IME later (same palette contract).
export interface KbPalette {
  background: string;
  keyBackground: string;
  keyText: string;
  accent: string;
  secondaryText: string;
  toolbar: string;
  suggestionBar: string;
  spacebar: string;
  pressed: string;
  actionKey: string;
  actionText: string;
}

function mk(bg: string, key: string, txt: string, acc: string): KbPalette {
  return {
    background: bg, keyBackground: key, keyText: txt, accent: acc,
    secondaryText: txt + "99", toolbar: bg, suggestionBar: bg,
    spacebar: key, pressed: acc + "44", actionKey: acc, actionText: bg,
  };
}

export const KB_THEMES: Record<string, KbPalette> = {
  theme_moss: mk("#111412", "#252C28", "#E1E4DF", "#8DB298"),
  theme_daylight: mk("#E9ECE6", "#FFFFFF", "#1C1F1C", "#415C49"),
  theme_charcoal: mk("#0E0E10", "#1E1E22", "#F2F2F5", "#6C7BFF"),
  theme_sakura: mk("#2A1520", "#3D1E2E", "#FCE4EC", "#FF6FA5"),
  theme_ocean: mk("#08222E", "#0E3444", "#E0F4FF", "#33C6DD"),
  theme_sunset: mk("#2B1410", "#3E1E16", "#FFE7D6", "#FF8A47"),
  theme_neon_grid: mk("#07060F", "#141127", "#EAE6FF", "#B14BFF"),
  theme_paper: mk("#E7E1D2", "#F7F3E9", "#2B2618", "#8A7A45"),
  theme_forest_night: mk("#0B1410", "#16241C", "#DFF0E4", "#5FBF7E"),
  theme_ember: mk("#1A0E0E", "#2C1615", "#FFE1DC", "#FF5A4D"),
  theme_slate: mk("#1B1E22", "#2A2F35", "#E6EAEE", "#9AA7B4"),
  theme_aurora: mk("#050B14", "#0C1A2B", "#DCF3FF", "#4DE0C0"),
};

export function resolveKbTheme(id: string): KbPalette {
  return KB_THEMES[id] ?? KB_THEMES.theme_moss;
}
