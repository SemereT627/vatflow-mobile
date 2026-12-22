// vatflow-web's palette (src/app/globals.css), dark and light. Same names as the
// web, so the two apps read as one product. tailwind.config.js reads them as CSS
// variables (set in context/theme-context.tsx); StyleSheet code gets the active
// set from useTheme().
export const darkColors = {
  background: "#111214",
  /** Cards; then active tabs and badges; then buttons. */
  surface: "#191a1c",
  surface2: "#252628",
  raised: "#2b2c30",
  line: "#252628",
  ink: "#feffff",
  inkSoft: "#a0a1a3",
  inkFaint: "#8a8b8d",
  /** The one main button on a screen (mobile only: found at a glance at the till). */
  action: "#feffff",
  actionInk: "#151618",
  good: "#3fe09a",
  goodBg: "#16352a",
  warn: "#ecc07b",
  warnBg: "#3d3018",
  critical: "#f58279",
  criticalBg: "#40211f",
};

export type Palette = typeof darkColors;

export const lightColors: Palette = {
  background: "#f0f0f2",
  surface: "#ffffff",
  surface2: "#ebebee",
  raised: "#e3e3e7",
  line: "#e2e2e6",
  ink: "#151618",
  inkSoft: "#595a60",
  inkFaint: "#696a70",
  action: "#151618",
  actionInk: "#ffffff",
  good: "#0b6b41",
  goodBg: "#d9f4e6",
  warn: "#7f5304",
  warnBg: "#fbecd0",
  critical: "#b02c20",
  criticalBg: "#fce3e0",
};

export const radius = { tile: 8, row: 12, card: 12, pill: 999 };

// Geist, same as vatflow-web. These are the @expo-google-fonts export names
// loaded in app/_layout.tsx; each weight is its own family, so never pair them
// with fontWeight.
export const fonts = {
  regular: "Geist_400Regular",
  medium: "Geist_500Medium",
  semibold: "Geist_600SemiBold",
};
