import { useCallback, useState } from "react";
import { View, Text, Pressable, ScrollView, Alert, ActivityIndicator } from "react-native";
import { useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Constants from "expo-constants";
import { useAuth } from "@/context/auth-context";
import { getCachedProfile, getSyncIssue, type CachedProfile, type SyncIssue } from "@/lib/db";
import { refreshProfile, runSaleSync } from "@/lib/sync";
import { useTheme } from "@/context/theme-context";
import { Label, PillTabs, ScreenHeader, StatusPill } from "@/components/pulse";

function initialsOf(name: string): string {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function ProfileScreen() {
  const { colors, scheme, setScheme } = useTheme();
  const insets = useSafeAreaInsets();
  const { session, signOut } = useAuth();
  const [profile, setProfile] = useState<CachedProfile | null>(null);
  const [issue, setIssue] = useState<SyncIssue | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const load = useCallback(async () => {
    const cached = await getCachedProfile();
    if (cached) setProfile(cached);
    setIssue(await getSyncIssue());
    const fresh = await refreshProfile();
    if (fresh) setProfile(fresh);
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  async function handleSyncNow() {
    setSyncing(true);
    const result = await runSaleSync();
    setIssue(await getSyncIssue());
    setSyncing(false);
    Alert.alert(
      "Sync complete",
      result.synced === 0 && result.rejected === 0
        ? "Nothing to sync — you're up to date."
        : `Synced ${result.synced}${result.rejected > 0 ? `, ${result.rejected} rejected` : ""}.`
    );
  }

  function handleSignOut() {
    Alert.alert("Sign out?", "You'll need to sign in again to record or sync sales.", [
      { text: "Cancel", style: "cancel" },
      { text: "Sign out", style: "destructive", onPress: signOut },
    ]);
  }

  const email = profile?.email ?? session?.user.email ?? "";
  const fullName = profile?.fullName ?? email;
  const showEmail = !!email && email !== fullName;

  return (
    <View className="flex-1 bg-background">
      <ScreenHeader title="Profile" subtitle="Account and sync" topInset={insets.top} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16, gap: 10 }}>
        <View className="flex-row items-center gap-3.5 rounded-card border border-line bg-surface p-4">
          <View className="h-14 w-14 items-center justify-center rounded-full bg-brand">
            {loading && !profile ? (
              <ActivityIndicator color={colors.brandInk} />
            ) : (
              <Text className="font-sans-semibold text-xl text-brand-ink">{initialsOf(fullName || "?")}</Text>
            )}
          </View>
          <View className="flex-1">
            <Text className="font-sans-semibold text-[17px] text-ink" numberOfLines={1}>
              {fullName}
            </Text>
            {showEmail && (
              <Text className="mt-0.5 font-sans text-[13px] text-ink-soft" numberOfLines={1}>
                {email}
              </Text>
            )}
          </View>
          {profile && <StatusPill label={profile.role === "admin" ? "Admin" : "Seller"} tone="flat" />}
        </View>

        {profile && (
          <View className="rounded-card border border-line bg-surface px-4 pb-1.5 pt-4">
            <Label>Shop</Label>
            <Text className="mb-3 mt-2 font-sans-semibold text-[15px] text-ink">{profile.shop.businessName}</Text>
            <View className="flex-row justify-between border-t border-line py-2.5">
              <Text className="font-sans text-[13px] text-ink-soft">TIN</Text>
              <Text className="font-mono text-[13px] text-ink">{profile.shop.tin ?? "—"}</Text>
            </View>
            <View className="flex-row justify-between border-t border-line py-2.5">
              <Text className="font-sans text-[13px] text-ink-soft">VAT rate</Text>
              <Text className="font-mono text-[13px] text-ink">{(profile.shop.vatRate * 100).toFixed(0)}%</Text>
            </View>
          </View>
        )}

        <View className="gap-3 rounded-card border border-line bg-surface p-4">
          <Label>Sync</Label>
          {issue ? (
            <View className="flex-row items-center gap-2 rounded-tile bg-critical-bg px-3 py-2.5">
              <Ionicons name="warning-outline" size={16} color={colors.critical} />
              <Text className="flex-1 font-sans text-[13px] text-critical">{issue.message}</Text>
            </View>
          ) : (
            <View className="flex-row items-center gap-2 rounded-tile bg-good-bg px-3 py-2.5">
              <Ionicons name="checkmark-circle-outline" size={16} color={colors.good} />
              <Text className="flex-1 font-sans text-[13px] text-good">Nothing pending</Text>
            </View>
          )}
          <Pressable
            onPress={handleSyncNow}
            disabled={syncing}
            className={`h-11 flex-row items-center justify-center gap-2 rounded-full border border-line bg-surface-2 ${
              syncing ? "opacity-50" : ""
            }`}
          >
            <Ionicons name="sync-outline" size={16} color={colors.ink} />
            <Text className="font-sans-semibold text-sm text-ink">{syncing ? "Syncing…" : "Sync now"}</Text>
          </Pressable>
        </View>

        <View className="gap-3 rounded-card border border-line bg-surface p-4">
          <Label>Appearance</Label>
          <PillTabs
            options={[
              { value: "dark", label: "Dark" },
              { value: "light", label: "Light" },
            ]}
            value={scheme}
            onChange={setScheme}
          />
        </View>

        <Pressable
          onPress={handleSignOut}
          className="mt-1 h-12 flex-row items-center justify-center gap-2 rounded-full bg-critical-bg"
        >
          <Ionicons name="log-out-outline" size={16} color={colors.critical} />
          <Text className="font-sans-semibold text-[15px] text-critical">Sign out</Text>
        </Pressable>
        <Text className="mt-1 text-center font-sans text-xs text-ink-soft">
          VatFlow v{Constants.expoConfig?.version ?? "1.0.0"}
        </Text>
      </ScrollView>
    </View>
  );
}
