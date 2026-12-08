import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { View } from "react-native";
import { vars } from "nativewind";
import Storage from "expo-sqlite/kv-store";
import { darkColors, lightColors, type Palette } from "@/constants/theme";

export type Scheme = "dark" | "light";

const KEY = "theme";

/** surface2 -> --surface-2, inkSoft -> --ink-soft: the names tailwind.config.js uses. */
function cssVars(p: Palette) {
  return vars(Object.fromEntries(Object.entries(p).map(([k, v]) => [`--${k.replace(/([A-Z0-9])/g, "-$1").toLowerCase()}`, v])));
}

const THEMES = {
  dark: { colors: darkColors, vars: cssVars(darkColors), shadowOpacity: 0.5 },
  light: { colors: lightColors, vars: cssVars(lightColors), shadowOpacity: 0.12 },
};

/** Synchronous read, so the first frame already has the saved theme. Dark by default. */
function savedScheme(): Scheme {
  try {
    return Storage.getItemSync(KEY) === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

type ThemeValue = { scheme: Scheme; colors: Palette; shadowOpacity: number; setScheme: (s: Scheme) => void };

const ThemeContext = createContext<ThemeValue | null>(null);

/** Holds the light/dark choice and sets the CSS variables every className colour reads. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [scheme, setSchemeState] = useState<Scheme>(savedScheme);
  const theme = THEMES[scheme];

  const value = useMemo<ThemeValue>(
    () => ({
      scheme,
      colors: theme.colors,
      shadowOpacity: theme.shadowOpacity,
      setScheme: (s) => {
        setSchemeState(s);
        try {
          Storage.setItemSync(KEY, s);
        } catch {}
      },
    }),
    [scheme, theme]
  );

  return (
    <ThemeContext.Provider value={value}>
      <View style={[{ flex: 1 }, theme.vars]}>{children}</View>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}

/** Themed StyleSheet: `make` must be a module-level function so the memo holds. */
export function useStyles<T>(make: (c: Palette) => T): T {
  const { colors } = useTheme();
  return useMemo(() => make(colors), [colors, make]);
}
