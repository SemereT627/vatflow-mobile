import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View, type TextStyle, type ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { fonts, radius, type Palette } from "@/constants/theme";
import { useStyles, useTheme } from "@/context/theme-context";

/** Shared pieces of the web's look: page header, segmented tabs, status
 * pills, quantity stepper and the quiet card label. */

/** 1,234.50 — totals and line amounts. */
export function money(n: number) {
  return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** Page title + muted subtitle, with optional controls either side. */
export function ScreenHeader({
  title,
  subtitle,
  left,
  right,
  topInset,
}: {
  title: string;
  subtitle?: string | null;
  left?: ReactNode;
  right?: ReactNode;
  topInset: number;
}) {
  const styles = useStyles(makeStyles);
  return (
    <View style={[styles.header, { paddingTop: topInset + 12 }]}>
      {left}
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right}
    </View>
  );
}

/** 40px rounded tile holding one icon, e.g. Back. */
export function IconTile({
  icon,
  label,
  onPress,
  color,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  color?: string;
}) {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={6} style={styles.tile}>
      <Ionicons name={icon} size={20} color={color ?? colors.ink} />
    </Pressable>
  );
}

/** Quiet card label (the web's KPI labels). */
export function Label({ children, style }: { children: ReactNode; style?: TextStyle }) {
  const styles = useStyles(makeStyles);
  return <Text style={[styles.label, style]}>{children}</Text>;
}

export type Tone = "good" | "warn" | "critical" | "flat";

function tonesOf(colors: Palette): Record<Tone, { color: string; bg: string }> {
  return {
    good: { color: colors.good, bg: colors.goodBg },
    warn: { color: colors.warn, bg: colors.warnBg },
    critical: { color: colors.critical, bg: colors.criticalBg },
    flat: { color: colors.inkSoft, bg: colors.surface2 },
  };
}

/** Soft-coloured status pill (sync state, review status, role). */
export function StatusPill({ label, tone }: { label: string; tone: Tone }) {
  const styles = useStyles(makeStyles);
  const t = tonesOf(useTheme().colors)[tone];
  return (
    <View style={[styles.pill, { backgroundColor: t.bg }]}>
      <Text numberOfLines={1} style={[styles.pillText, { color: t.color }]}>
        {label}
      </Text>
    </View>
  );
}

/** Segmented track with a raised selected tab; options may carry a count badge. */
export function PillTabs<T extends string>({
  options,
  value,
  onChange,
  style,
}: {
  options: readonly { value: T; label: string; count?: number; tone?: Tone }[];
  value: T;
  onChange: (value: T) => void;
  style?: ViewStyle;
}) {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const tones = tonesOf(colors);
  return (
    <View accessibilityRole="tablist" style={[styles.track, style]}>
      {options.map((opt) => {
        const active = opt.value === value;
        const tone = tones[opt.tone ?? "flat"];
        return (
          <Pressable
            key={opt.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(opt.value)}
            style={[styles.tab, active && { backgroundColor: colors.raised }]}
          >
            <Text
              numberOfLines={1}
              style={{
                fontFamily: fonts.medium,
                fontSize: 13,
                color: active ? colors.ink : colors.inkSoft,
              }}
            >
              {opt.label}
            </Text>
            {!!opt.count && (
              <View style={[styles.count, { backgroundColor: tone.bg }]}>
                <Text style={[styles.countText, { color: tone.color }]}>{opt.count}</Text>
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

/** − value + in one track. `children` is the value
 * (plain text, or an input while it's being typed). */
export function Stepper({
  onMinus,
  onPlus,
  children,
}: {
  onMinus: () => void;
  onPlus: () => void;
  children: ReactNode;
}) {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  return (
    <View style={styles.stepper}>
      <Pressable onPress={onMinus} hitSlop={6} accessibilityLabel="Remove one" style={styles.stepBtn}>
        <Ionicons name="remove" size={16} color={colors.ink} />
      </Pressable>
      {children}
      <Pressable
        onPress={onPlus}
        hitSlop={6}
        accessibilityLabel="Add one"
        style={styles.stepBtn}
      >
        <Ionicons name="add" size={16} color={colors.ink} />
      </Pressable>
    </View>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    header: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingBottom: 12 },
    title: { fontFamily: fonts.semibold, fontSize: 24, color: colors.ink, letterSpacing: -0.4 },
    subtitle: { fontFamily: fonts.regular, fontSize: 13, color: colors.inkSoft, marginTop: 2 },
    tile: {
      width: 40,
      height: 40,
      borderRadius: radius.tile,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.surface,
      alignItems: "center",
      justifyContent: "center",
    },
    label: {
      fontFamily: fonts.medium,
      fontSize: 13,
      color: colors.inkSoft,
    },
    pill: {
      flexDirection: "row",
      alignItems: "center",
      alignSelf: "flex-start",
      height: 22,
      paddingHorizontal: 9,
      borderRadius: radius.pill,
      flexShrink: 1,
    },
    pillText: { fontFamily: fonts.medium, fontSize: 11, flexShrink: 1 },
    track: {
      flexDirection: "row",
      padding: 4,
      borderRadius: radius.row,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.surface,
    },
    tab: {
      flex: 1,
      height: 36,
      borderRadius: radius.tile,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
    },
    count: {
      minWidth: 18,
      height: 18,
      borderRadius: 9,
      paddingHorizontal: 5,
      alignItems: "center",
      justifyContent: "center",
    },
    countText: { fontFamily: fonts.semibold, fontSize: 10 },
    stepper: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      padding: 3,
      borderRadius: radius.tile + 3,
      backgroundColor: colors.background,
    },
    stepBtn: {
      width: 30,
      height: 30,
      borderRadius: radius.tile,
      backgroundColor: colors.raised,
      alignItems: "center",
      justifyContent: "center",
    },
  });
