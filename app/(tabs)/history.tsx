import { useCallback, useState } from "react";
import { View, Text, FlatList, RefreshControl, Pressable, Alert } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { getAllSales, discardSale, getSyncIssue, type PendingSale, type SyncIssue } from "@/lib/db";
import { refreshReviewStatuses, runSaleSync } from "@/lib/sync";
import { useCart } from "@/context/cart-context";
import { lineTotal } from "@/lib/vat";
import { colors } from "@/constants/theme";
import { Label, PillTabs, ScreenHeader, StatusPill, money, type Tone } from "@/components/pulse";

type Badge = { label: string; tone: Tone };
type Filter = "all" | "pending" | "fix" | "approved";

const STATUS_BADGE: Record<PendingSale["status"], Badge> = {
  pending: { label: "Waiting to sync", tone: "warn" },
  syncing: { label: "Syncing…", tone: "warn" },
  synced: { label: "Synced", tone: "good" },
  rejected: { label: "Rejected", tone: "critical" },
};

// Once synced, the admin's review is what matters to the seller.
const REVIEW_BADGE: Record<NonNullable<PendingSale["reviewStatus"]>, Badge> = {
  pending: { label: "Pending review", tone: "warn" },
  approved: { label: "Approved", tone: "good" },
  rejected: { label: "Needs fixing", tone: "critical" },
};

function badgeFor(sale: PendingSale): Badge {
  if (sale.status === "synced" && sale.reviewStatus) return REVIEW_BADGE[sale.reviewStatus];
  return STATUS_BADGE[sale.status];
}

function filterOf(sale: PendingSale): Exclude<Filter, "all"> {
  if (sale.status === "rejected" || (sale.status === "synced" && sale.reviewStatus === "rejected")) return "fix";
  if (sale.status === "synced" && sale.reviewStatus === "approved") return "approved";
  return "pending";
}

function saleTotal(sale: PendingSale): number {
  return sale.items.reduce((sum, line) => sum + lineTotal(line.quantity, line.unitPrice), 0);
}

// Same day string new sales are saved with (sale-review.tsx).
function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

/** "Today" or "Mon 1 Dec" for a YYYY-MM-DD sale date. */
function dayLabel(iso: string): string {
  if (iso === todayIso()) return "Today";
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
}

export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { loadForEdit } = useCart();
  const [sales, setSales] = useState<PendingSale[]>([]);
  const [issue, setIssue] = useState<SyncIssue | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<Filter>("all");

  const load = useCallback(async () => {
    setSales(await getAllSales());
    setIssue(await getSyncIssue());
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
      // Show local data immediately, then pick up the admin's latest reviews.
      refreshReviewStatuses().then(load);
    }, [load])
  );

  async function handleRefresh() {
    setRefreshing(true);
    await runSaleSync();
    await refreshReviewStatuses();
    await load();
    setRefreshing(false);
  }

  async function handleFix(sale: PendingSale) {
    await loadForEdit(sale);
    router.push("/sale-review");
  }

  function handleDiscard(clientId: string) {
    Alert.alert("Discard sale?", "This removes the rejected entry from your queue.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Discard",
        style: "destructive",
        onPress: async () => {
          await discardSale(clientId);
          load();
        },
      },
    ]);
  }

  // Sales the server refused never became receipts, so they don't count.
  const today = sales.filter((s) => s.saleDate === todayIso() && s.status !== "rejected");
  const todayTotal = today.reduce((sum, s) => sum + saleTotal(s), 0);
  const counts = { pending: 0, fix: 0, approved: 0 };
  for (const s of sales) counts[filterOf(s)]++;
  const shown = filter === "all" ? sales : sales.filter((s) => filterOf(s) === filter);

  return (
    <View className="flex-1 bg-background">
      <ScreenHeader
        title="History"
        subtitle={`${sales.length} ${sales.length === 1 ? "receipt" : "receipts"}`}
        topInset={insets.top}
      />

      <FlatList
        data={shown}
        keyExtractor={(item) => item.clientId}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16, gap: 8 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.brand}
            colors={[colors.brandInk]}
            progressBackgroundColor={colors.brand}
          />
        }
        ListHeaderComponent={
          <View className="gap-2.5 pb-0.5">
            {issue && (
              <View className="flex-row items-center gap-2 rounded-row bg-critical-bg px-3.5 py-3">
                <Ionicons name="warning-outline" size={16} color={colors.critical} />
                <Text className="flex-1 font-sans text-[13px] text-critical">{issue.message}</Text>
              </View>
            )}

            <View className="rounded-card border border-line bg-surface px-[18px] pb-[18px] pt-4">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center gap-2">
                  <Ionicons name="calendar-outline" size={14} color={colors.inkSoft} />
                  <Label>Today</Label>
                </View>
                <StatusPill label={`${today.length} ${today.length === 1 ? "receipt" : "receipts"}`} tone="flat" />
              </View>
              <Text className="mt-3.5 font-sans-semibold text-[30px] leading-[34px] tracking-[-0.6px] text-ink">
                {money(todayTotal)}
                <Text className="font-sans-medium text-sm tracking-[0px] text-ink-soft"> ETB</Text>
              </Text>
              <Text className="mt-1 font-sans text-xs text-ink-soft">Before VAT</Text>
            </View>

            <PillTabs
              value={filter}
              onChange={setFilter}
              options={[
                { value: "all", label: "All" },
                { value: "pending", label: "Pending", count: counts.pending, tone: "warn" },
                { value: "fix", label: "Fix", count: counts.fix, tone: "critical" },
                { value: "approved", label: "Approved" },
              ]}
            />
          </View>
        }
        ListEmptyComponent={
          <Text className="py-6 text-center font-sans text-[13px] text-ink-soft">
            {sales.length === 0 ? "No sales recorded yet." : "Nothing here."}
          </Text>
        }
        renderItem={({ item }) => {
          const badge = badgeFor(item);
          const needsFixing = item.status === "synced" && item.reviewStatus === "rejected";
          return (
            <View className="gap-2 rounded-row border border-line bg-surface px-3.5 py-3">
              <View className="flex-row items-center justify-between gap-2">
                <Text className="font-mono-semibold text-sm text-ink">#{item.vatReceiptNumber}</Text>
                <View className="flex-row items-center gap-2">
                  <StatusPill label={badge.label} tone={badge.tone} />
                  {item.status === "rejected" && (
                    <Pressable onPress={() => handleDiscard(item.clientId)} hitSlop={10} accessibilityLabel="Discard">
                      <Ionicons name="trash-outline" size={16} color={colors.inkSoft} />
                    </Pressable>
                  )}
                </View>
              </View>
              <View className="flex-row items-center justify-between">
                <Text className="font-sans text-xs text-ink-soft">
                  {dayLabel(item.saleDate)} · {item.items.length} {item.items.length === 1 ? "item" : "items"}
                </Text>
                <Text className="font-mono text-[13px] text-ink">{money(saleTotal(item))}</Text>
              </View>
              {item.status === "rejected" && item.failReason && (
                <Text className="rounded-[10px] bg-critical-bg px-2.5 py-2 font-sans text-xs text-critical">
                  {item.failReason}
                </Text>
              )}
              {needsFixing && item.reviewNote && (
                <Text className="rounded-[10px] bg-critical-bg px-2.5 py-2 font-sans text-xs text-critical">
                  <Text className="font-sans-semibold">Admin: </Text>
                  {item.reviewNote}
                </Text>
              )}
              {needsFixing && item.serverId && (
                <Pressable
                  onPress={() => handleFix(item)}
                  className="h-[34px] flex-row items-center gap-1.5 self-start rounded-full bg-brand px-3.5"
                >
                  <Ionicons name="create-outline" size={14} color={colors.brandInk} />
                  <Text className="font-sans-semibold text-[13px] text-brand-ink">Fix and resubmit</Text>
                </Pressable>
              )}
            </View>
          );
        }}
      />
    </View>
  );
}
