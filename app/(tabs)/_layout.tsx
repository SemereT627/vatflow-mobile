import { useCallback, useEffect, useRef, type ComponentProps } from "react";
import { View, Animated, Easing, Pressable, Text, StyleSheet } from "react-native";
import { Redirect, Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/context/auth-context";
import { useAutoSync } from "@/hooks/use-auto-sync";
import { fonts, radius, type Palette } from "@/constants/theme";
import { useStyles, useTheme } from "@/context/theme-context";

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>["tabBar"]>>[0];

const TABS: Record<
  string,
  { label: string; icon: keyof typeof Ionicons.glyphMap; iconActive: keyof typeof Ionicons.glyphMap }
> = {
  index: { label: "New sale", icon: "add-circle-outline", iconActive: "add-circle" },
  history: { label: "History", icon: "time-outline", iconActive: "time" },
  profile: { label: "Profile", icon: "person-outline", iconActive: "person" },
};

export default function TabsLayout() {
  const { session, loading } = useAuth();
  useAutoSync();

  if (!loading && !session) {
    return <Redirect href="/login" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: "fade",
        // Default fade is 150 ms linear; shorter + ease-out feels snappier.
        transitionSpec: { animation: "timing", config: { duration: 100, easing: Easing.out(Easing.quad) } },
      }}
      tabBar={(props) => <FloatingTabBar {...props} />}
    >
      <Tabs.Screen name="index" options={{ title: "New sale" }} />
      <Tabs.Screen name="history" options={{ title: "History" }} />
      <Tabs.Screen name="profile" options={{ title: "Profile" }} />
    </Tabs>
  );
}

const ITEM_W = 76;
const ITEM_H = 52;
const PAD = 6;

/** Dark pill floating on the page that hugs its items: icon over label on
 * every tab, and a lime pill that slides to the active one. */
function FloatingTabBar({ state, navigation }: TabBarProps) {
  const insets = useSafeAreaInsets();
  const styles = useStyles(makeStyles);
  const { shadowOpacity } = useTheme();
  const routes = state.routes.filter((r) => TABS[r.name]);
  const activeIndex = Math.max(0, routes.findIndex((r) => r.key === state.routes[state.index]?.key));
  const slide = useRef(new Animated.Value(activeIndex)).current;
  const fades = useRef(routes.map((_, i) => new Animated.Value(i === activeIndex ? 1 : 0))).current;
  const target = useRef(activeIndex);

  // Started straight from the tap (native driver), so the pill moves before
  // the new screen has rendered instead of waiting for navigation state.
  const animateTo = useCallback(
    (i: number) => {
      if (target.current === i) return;
      target.current = i;
      Animated.parallel([
        Animated.timing(slide, { toValue: i, duration: 160, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        ...fades.map((f, j) => Animated.timing(f, { toValue: j === i ? 1 : 0, duration: 120, useNativeDriver: true })),
      ]).start();
    },
    [slide, fades],
  );

  // Back button or any other navigation that isn't a tap on the bar.
  useEffect(() => animateTo(activeIndex), [activeIndex, animateTo]);

  return (
    <View style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 12) + 4 }]}>
      <View style={[styles.bar, { shadowOpacity }]}>
        <Animated.View
          pointerEvents="none"
          style={[styles.indicator, { transform: [{ translateX: Animated.multiply(slide, ITEM_W) }] }]}
        />
        {routes.map((route, i) => {
          const tab = TABS[route.name];
          const focused = i === activeIndex;
          const onPress = () => {
            const event = navigation.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) {
              animateTo(i);
              navigation.navigate(route.name, route.params);
            }
          };
          return <TabItem key={route.key} tab={tab} focused={focused} fade={fades[i]} onPress={onPress} />;
        })}
      </View>
    </View>
  );
}

/** Muted outline icon and the dark filled one stacked; focus crossfades them. */
function TabItem({
  tab,
  focused,
  fade,
  onPress,
}: {
  tab: (typeof TABS)[string];
  focused: boolean;
  fade: Animated.Value;
  onPress: () => void;
}) {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={tab.label}
      style={styles.item}
    >
      <Animated.View style={[styles.layer, { opacity: Animated.subtract(1, fade) }]}>
        <Ionicons name={tab.icon} size={22} color={colors.inkSoft} />
        <Text numberOfLines={1} maxFontSizeMultiplier={1.3} style={[styles.label, { color: colors.inkSoft }]}>
          {tab.label}
        </Text>
      </Animated.View>
      <Animated.View style={[styles.layer, StyleSheet.absoluteFill, { opacity: fade }]}>
        <Ionicons name={tab.iconActive} size={22} color={colors.brandInk} />
        <Text numberOfLines={1} maxFontSizeMultiplier={1.3} style={[styles.label, { color: colors.brandInk }]}>
          {tab.label}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    wrap: { backgroundColor: colors.background, alignItems: "center", paddingTop: 8 },
    bar: {
      flexDirection: "row",
      padding: PAD,
      borderRadius: radius.pill,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.surface,
      shadowColor: "#000000",
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 8 },
      elevation: 10,
    },
    indicator: {
      position: "absolute",
      top: PAD,
      left: PAD,
      width: ITEM_W,
      height: ITEM_H,
      borderRadius: ITEM_H / 2,
      backgroundColor: colors.brand,
    },
    item: { width: ITEM_W, height: ITEM_H },
    layer: { flex: 1, alignItems: "center", justifyContent: "center", gap: 2 },
    // Full item width, not shrink-to-fit: Android (Samsung fonts, big font scale)
    // measures the word a bit narrower than it draws, which wrapped "New sale" to
    // "New" and clipped "History" to "Histor".
    label: { fontFamily: fonts.semibold, fontSize: 11, alignSelf: "stretch", textAlign: "center" },
  });
