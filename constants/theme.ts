// vatflow-web's "Pulse" tokens (src/app/globals.css), dark and light. Same names
// as the web, so the two apps read as one product. tailwind.config.js reads
// them as CSS variables (set in context/theme-context.tsx); StyleSheet code gets
// the active set from useTheme().
export const darkColors = {
  background: "#0d0d0f",
  surface: "#141414",
  surface2: "#1b1b1a",
  line: "rgba(255,255,255,0.07)",
  ink: "#f4f4f2",
  inkSoft: "#9d9d9a",
  inkFaint: "#6a6a67",
  brand: "#9cea36",
  brandInk: "#0e1802",
  /** Lime at 15%: the web's active rail tile. */
  brandTint: "rgba(156,234,54,0.15)",
  /** Lime used as text or an icon on a non-lime background. */
  brandStrong: "#9cea36",
  /** Stepper − button sitting on surface-2. */
  control: "#0d0d0f",
  good: "#9cea36",
  goodBg: "#262d14",
  warn: "#d9a441",
  warnBg: "#3a2e12",
  critical: "#e5584a",
  criticalBg: "#321b15",
};

export type Palette = typeof darkColors;

// Lime fills stay lime with dark ink on them; lime read as text becomes dark
// green, and status colours are darkened to keep text at 4.5:1 on light.
export const lightColors: Palette = {
  background: "#f3f3ef",
  surface: "#ffffff",
  surface2: "#ecece7",
  line: "rgba(0,0,0,0.08)",
  ink: "#161616",
  inkSoft: "#62625d",
  inkFaint: "#8a8a84",
  brand: "#9cea36",
  brandInk: "#0e1802",
  brandTint: "rgba(156,234,54,0.28)",
  brandStrong: "#377309",
  control: "#ffffff",
  good: "#377309",
  goodBg: "#e5f3cf",
  warn: "#855a04",
  warnBg: "#f7ecd2",
  critical: "#b3321f",
  criticalBg: "#fbe4e0",
};

export const radius = { tile: 12, row: 14, card: 16, pill: 999 };

// Lexend for text, Geist Mono for amounts — same as vatflow-web. These are the
// @expo-google-fonts export names loaded in app/_layout.tsx; each weight is its
// own family, so never pair them with fontWeight.
export const fonts = {
  regular: "Lexend_400Regular",
  medium: "Lexend_500Medium",
  semibold: "Lexend_600SemiBold",
  bold: "Lexend_700Bold",
  mono: "GeistMono_500Medium",
  monoSemibold: "GeistMono_600SemiBold",
};
