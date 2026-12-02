// vatflow-web's "Pulse" dark tokens (src/app/globals.css): near-black page,
// #141414 cards, lime as the only accent. Same names as the web, so the two
// apps read as one product. Keep tailwind.config.js in step.
export const colors = {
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
  good: "#9cea36",
  goodBg: "#262d14",
  warn: "#d9a441",
  warnBg: "#3a2e12",
  critical: "#e5584a",
  criticalBg: "#321b15",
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
