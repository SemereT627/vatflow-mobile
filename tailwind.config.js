/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      // Same values as constants/theme.ts (vatflow-web's "Pulse" dark tokens).
      colors: {
        background: "#0d0d0f",
        surface: "#141414",
        "surface-2": "#1b1b1a",
        line: "rgba(255,255,255,0.07)",
        ink: "#f4f4f2",
        "ink-soft": "#9d9d9a",
        "ink-faint": "#6a6a67",
        brand: "#9cea36",
        "brand-ink": "#0e1802",
        "brand-tint": "rgba(156,234,54,0.15)",
        good: "#9cea36",
        "good-bg": "#262d14",
        warn: "#d9a441",
        "warn-bg": "#3a2e12",
        critical: "#e5584a",
        "critical-bg": "#321b15",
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
