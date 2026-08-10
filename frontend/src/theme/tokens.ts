// App (companion) UI design tokens from design_guidelines.json.
export const SPACING = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, "2xl": 32, "3xl": 48 } as const;
export const RADIUS = { sm: 6, md: 12, lg: 20, pill: 999 } as const;
export const FONT = { sm: 12, base: 14, lg: 16, xl: 20, "2xl": 24 } as const;

export interface Palette {
  surface: string;
  onSurface: string;
  surfaceSecondary: string;
  onSurfaceSecondary: string;
  surfaceTertiary: string;
  onSurfaceTertiary: string;
  surfaceInverse: string;
  onSurfaceInverse: string;
  brand: string;
  onBrand: string;
  brandSecondary: string;
  onBrandSecondary: string;
  brandTertiary: string;
  onBrandTertiary: string;
  success: string;
  warning: string;
  error: string;
  onError: string;
  border: string;
  borderStrong: string;
}

export const LIGHT: Palette = {
  surface: "#FAFBF9", onSurface: "#1C1F1C",
  surfaceSecondary: "#F1F3EE", onSurfaceSecondary: "#2A2E2B",
  surfaceTertiary: "#E3E8DF", onSurfaceTertiary: "#373D39",
  surfaceInverse: "#1C1F1C", onSurfaceInverse: "#FAFBF9",
  brand: "#415C49", onBrand: "#FFFFFF",
  brandSecondary: "#EAF0EB", onBrandSecondary: "#273A2D",
  brandTertiary: "#D2E0D6", onBrandTertiary: "#1A261D",
  success: "#2E6E45", warning: "#E5AD00", error: "#BA1A1A", onError: "#FFFFFF",
  border: "#E3E8DF", borderStrong: "#BFC9C2",
};

export const DARK: Palette = {
  surface: "#111412", onSurface: "#E1E4DF",
  surfaceSecondary: "#1A1F1C", onSurfaceSecondary: "#C7CAC5",
  surfaceTertiary: "#252C28", onSurfaceTertiary: "#A0A49E",
  surfaceInverse: "#E1E4DF", onSurfaceInverse: "#111412",
  brand: "#8DB298", onBrand: "#0F1D15",
  brandSecondary: "#1D2D23", onBrandSecondary: "#B6DDC3",
  brandTertiary: "#283E31", onBrandTertiary: "#D2EBDC",
  success: "#449E64", warning: "#FFC933", error: "#FFB4AB", onError: "#690005",
  border: "#2D3430", borderStrong: "#444C47",
};
