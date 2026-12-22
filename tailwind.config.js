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
        raised: "var(--raised)",
        line: "var(--line)",
        ink: "var(--ink)",
        "ink-soft": "var(--ink-soft)",
        "ink-faint": "var(--ink-faint)",
        action: "var(--action)",
        "action-ink": "var(--action-ink)",
        good: "var(--good)",
        "good-bg": "var(--good-bg)",
        warn: "var(--warn)",
        "warn-bg": "var(--warn-bg)",
        critical: "var(--critical)",
        "critical-bg": "var(--critical-bg)",
      },
      borderRadius: {
        tile: "8px",
        row: "12px",
        card: "12px",
      },
      // Geist, like vatflow-web. Each token is one loaded weight:
      // React Native can't synthesize weights for custom fonts, so never add
      // font-bold/font-semibold — use the matching token.
      fontFamily: {
        sans: ["Geist_400Regular"],
        "sans-medium": ["Geist_500Medium"],
        "sans-semibold": ["Geist_600SemiBold"],
      },
    },
  },
  plugins: [],
};
