import React, { createContext, useContext } from "react";
import { useColorScheme } from "react-native";
import { DARK, LIGHT, Palette, SPACING, RADIUS, FONT } from "./tokens";
import { useSettings } from "@/src/store/settings";

interface Ctx {
  c: Palette;
  dark: boolean;
  spacing: typeof SPACING;
  radius: typeof RADIUS;
  font: typeof FONT;
}

const ThemeContext = createContext<Ctx | null>(null);

export function AppThemeProvider({ children }: { children: React.ReactNode }) {
  const { settings } = useSettings();
  const system = useColorScheme();
  const mode = settings.appearance === "system" ? system : settings.appearance;
  const dark = mode === "dark";
  const c = dark ? DARK : LIGHT;
  return (
    <ThemeContext.Provider value={{ c, dark, spacing: SPACING, radius: RADIUS, font: FONT }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme outside provider");
  return ctx;
}
