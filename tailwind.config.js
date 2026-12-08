/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      // CSS variables set from constants/theme.ts by context/theme-context.tsx
      // (dark or light), so these classes follow the user's theme choice.
      colors: {
        background: "var(--background)",
        surface: "var(--surface)",
        "surface-2": "var(--surface-2)",
        line: "var(--line)",
        ink: "var(--ink)",
        "ink-soft": "var(--ink-soft)",
        "ink-faint": "var(--ink-faint)",
        brand: "var(--brand)",
        "brand-ink": "var(--brand-ink)",
        "brand-tint": "var(--brand-tint)",
        "brand-strong": "var(--brand-strong)",
        control: "var(--control)",
        good: "var(--good)",
        "good-bg": "var(--good-bg)",
        warn: "var(--warn)",
        "warn-bg": "var(--warn-bg)",
        critical: "var(--critical)",
        "critical-bg": "var(--critical-bg)",
      },
      borderRadius: {
        tile: "12px",
        row: "14px",
        card: "16px",
      },
      // Lexend + Geist Mono, like vatflow-web. Each token is one loaded weight:
      // React Native can't synthesize weights for custom fonts, so never add
      // font-bold/font-semibold — use the matching token.
      fontFamily: {
        sans: ["Lexend_400Regular"],
        "sans-medium": ["Lexend_500Medium"],
        "sans-semibold": ["Lexend_600SemiBold"],
        "sans-bold": ["Lexend_700Bold"],
        mono: ["GeistMono_500Medium"],
        "mono-semibold": ["GeistMono_600SemiBold"],
      },
    },
  },
  plugins: [],
};
