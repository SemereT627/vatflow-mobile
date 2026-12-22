import { useEffect, useRef, useState } from "react";
import { View, Text, TextInput, Pressable, Alert, ScrollView, KeyboardAvoidingView, Platform } from "react-native";
import { useRouter } from "expo-router";
import * as Crypto from "expo-crypto";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { enqueueSale } from "@/lib/db";
import { resubmitSale, runSaleSync } from "@/lib/sync";
import { calcLine, lineTotal } from "@/lib/vat";
import { addisTodayIso } from "@/lib/date";
import { useTheme } from "@/context/theme-context";
import { useCart } from "@/context/cart-context";
import { IconTile, Label, ScreenHeader, Stepper, money } from "@/components/kit";

export default function SaleReviewScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const {
    cart,
    editing,
    receiptNumber,
    buyerName,
    buyerTin,
    vatRate,
    setReceiptNumber,
    setBuyerName,
    setBuyerTin,
    changeQuantity,
    commitLineQuantity,
    updateLineDescription,
    updateLinePrice,
    resetSale,
  } = useCart();

  const [submitting, setSubmitting] = useState(false);
  const [showBuyer, setShowBuyer] = useState(false);
  const [editingQtyId, setEditingQtyId] = useState<string | null>(null);

  // Leaving a correction unsaved must not leave the cart in edit mode for
  // the next new sale.
  const editingRef = useRef(editing);
  editingRef.current = editing;
  useEffect(() => {
    return () => {
      if (editingRef.current) resetSale();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const totals = cart.reduce(
    (acc, line) => {
      const t = calcLine(line.quantity, line.unitPrice, vatRate);
      return { net: acc.net + t.totalValue, vat: acc.vat + t.vat, gross: acc.gross + t.valueAfterVat };
    },
    { net: 0, vat: 0, gross: 0 }
  );

  async function confirmSave() {
    if (!receiptNumber.trim()) {
      Alert.alert("Missing receipt number", "Enter the VAT receipt number you issued.");
      return;
    }
    if (cart.length === 0) {
      Alert.alert("No items", "Add at least one item before saving.");
      return;
    }

    setSubmitting(true);
    if (editing) {
      const result = await resubmitSale({
        clientId: editing.clientId,
        serverId: editing.serverId,
        saleDate: editing.saleDate,
        buyerTin: buyerTin.trim() || null,
        buyerName: buyerName.trim() || null,
        items: cart,
      });
      setSubmitting(false);
      if (!result.ok) {
        Alert.alert("Couldn't resubmit", result.error);
        return;
      }
      resetSale();
      router.back();
      Alert.alert("Resubmitted", "Your corrected receipt is waiting for the admin's review again.");
      return;
    }
    try {
      await enqueueSale({
        clientId: Crypto.randomUUID(),
        vatReceiptNumber: receiptNumber.trim(),
        saleDate: addisTodayIso(),
        buyerTin: buyerTin.trim() || null,
        buyerName: buyerName.trim() || null,
        items: cart,
      });
      resetSale();
      runSaleSync();
      router.back();
      Alert.alert("Saved", "Sale recorded. It will sync automatically.");
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass = "h-11 rounded-tile border border-line bg-background px-3 font-sans text-sm text-ink";

  return (
    <View className="flex-1 bg-background">
      <ScreenHeader
        title={editing ? "Fix receipt" : "Review sale"}
        subtitle={
          editing
            ? "Number stays the same"
            : `${cart.length} ${cart.length === 1 ? "item" : "items"} · VAT ${(vatRate * 100).toFixed(0)}%`
        }
        left={<IconTile icon="arrow-back" label="Back" onPress={() => router.back()} />}
        topInset={insets.top}
      />

      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 4, paddingBottom: 20, gap: 12 }}
          keyboardShouldPersistTaps="handled"
        >
          {editing?.reviewNote && (
            <View className="flex-row items-start gap-2.5 rounded-row bg-critical-bg px-3.5 py-3">
              <Ionicons name="warning-outline" size={18} color={colors.critical} />
              <Text className="flex-1 font-sans text-[13px] leading-[19px] text-critical">
                <Text className="font-sans-semibold">Admin: </Text>
                {editing.reviewNote}
              </Text>
            </View>
          )}

          <View className="gap-2">
            <Label>Receipt number</Label>
            <View className="h-[50px] flex-row items-center gap-2.5 rounded-row border border-line bg-surface px-3.5">
              <Ionicons name={editing ? "lock-closed-outline" : "receipt-outline"} size={18} color={colors.inkFaint} />
              <TextInput
                className={`flex-1 font-sans-medium text-base ${editing ? "text-ink-soft" : "text-ink"}`}
                placeholder="VAT receipt number"
                placeholderTextColor={colors.inkFaint}
                value={receiptNumber}
                onChangeText={setReceiptNumber}
                editable={!editing}
                autoCapitalize="none"
              />
            </View>
          </View>

          <View className="rounded-card border border-line bg-surface px-4 pt-1">
            <View className="flex-row items-center justify-between pb-1 pt-3">
              <Text className="font-sans-semibold text-[15px] text-ink">Items</Text>
              {cart.length > 0 && <Text className="font-sans text-xs text-ink-soft">Tap a number to type it</Text>}
            </View>
            {cart.map((line, index) => (
              <View key={line.productId ?? line.description}>
                {index > 0 && <View className="h-px bg-line" />}
                <View className="gap-2 py-3">
                  <View className="flex-row items-center gap-3">
                    <TextInput
                      className="flex-1 font-sans-medium text-[15px] text-ink"
                      value={line.description}
                      onChangeText={(text) => updateLineDescription(line.productId!, text)}
                      placeholder="Name on receipt"
                      placeholderTextColor={colors.inkFaint}
                    />
                    <Stepper
                      onMinus={() => changeQuantity(line.productId!, -1)}
                      onPlus={() => changeQuantity(line.productId!, 1)}
                    >
                      {editingQtyId === line.productId ? (
                        <TextInput
                          key={`qty-edit-${line.productId}`}
                          autoFocus
                          selectTextOnFocus
                          keyboardType="decimal-pad"
                          defaultValue={String(line.quantity)}
                          className="min-w-12 rounded-lg bg-background px-1 py-0.5 text-center font-sans-semibold text-sm text-ink"
                          onEndEditing={(e) => {
                            commitLineQuantity(line.productId!, e.nativeEvent.text);
                            setEditingQtyId(null);
                          }}
                          onSubmitEditing={(e) => {
                            commitLineQuantity(line.productId!, e.nativeEvent.text);
                            setEditingQtyId(null);
                          }}
                        />
                      ) : (
                        <Pressable onPress={() => setEditingQtyId(line.productId!)} hitSlop={6}>
                          <Text className="min-w-7 text-center font-sans-semibold text-sm text-ink">{line.quantity}</Text>
                        </Pressable>
                      )}
                    </Stepper>
                  </View>
                  <View className="flex-row items-center gap-2">
                    <Text className="font-sans-medium text-xs text-ink-soft">{line.unitShortCode ?? "—"} ·</Text>
                    <TextInput
                      key={line.productId}
                      className="h-[30px] w-[88px] rounded-lg border border-line bg-background px-2 py-0 font-sans-medium text-xs text-ink"
                      defaultValue={String(line.unitPrice)}
                      onEndEditing={(e) => updateLinePrice(line.productId!, e.nativeEvent.text)}
                      keyboardType="decimal-pad"
                    />
                    <Text className="font-sans text-xs text-ink-soft">each</Text>
                    <Text className="ml-auto font-sans-medium text-[13px] text-ink">
                      {money(lineTotal(line.quantity, line.unitPrice))}
                    </Text>
                  </View>
                </View>
              </View>
            ))}
            {cart.length === 0 && <Text className="pb-5 pt-3 font-sans text-[13px] text-ink-soft">Cart is empty.</Text>}
          </View>

          {showBuyer ? (
            <View className="gap-2.5 rounded-card border border-line bg-surface px-4 pb-4 pt-3.5">
              <View className="flex-row items-center justify-between">
                <Text className="font-sans-semibold text-[15px] text-ink">Buyer</Text>
                <Pressable onPress={() => setShowBuyer(false)} hitSlop={10}>
                  <Text className="font-sans text-[13px] text-ink-soft">Hide</Text>
                </Pressable>
              </View>
              <TextInput
                className={inputClass}
                placeholder="Buyer name"
                placeholderTextColor={colors.inkFaint}
                value={buyerName}
                onChangeText={setBuyerName}
              />
              <TextInput
                className={inputClass}
                placeholder="Buyer TIN"
                placeholderTextColor={colors.inkFaint}
                value={buyerTin}
                onChangeText={setBuyerTin}
                autoCapitalize="none"
                keyboardType="number-pad"
              />
            </View>
          ) : (
            <Pressable
              onPress={() => setShowBuyer(true)}
              className="h-10 flex-row items-center gap-1.5 self-start rounded-tile border border-line bg-surface px-3.5"
            >
              <Ionicons name="add" size={16} color={colors.inkSoft} />
              <Text className="font-sans-medium text-[13px] text-ink-soft">
                {buyerName || buyerTin ? "Buyer details" : "Add buyer (optional)"}
              </Text>
            </Pressable>
          )}

          <View className="rounded-card border border-line bg-surface p-4">
            <Label>Total</Label>
            <Text className="mt-2.5 font-sans-semibold text-[30px] leading-[34px] tracking-[-0.6px] text-ink">
              {money(totals.gross)}
              <Text className="font-sans-medium text-sm tracking-[0px] text-ink-soft"> ETB</Text>
            </Text>
            <View className="mb-2.5 mt-3.5 h-px bg-line" />
            <View className="flex-row justify-between py-0.5">
              <Text className="font-sans text-[13px] text-ink-soft">Before VAT</Text>
              <Text className="font-sans-medium text-[13px] text-ink">{money(totals.net)}</Text>
            </View>
            <View className="flex-row justify-between py-0.5">
              <Text className="font-sans text-[13px] text-ink-soft">VAT {(vatRate * 100).toFixed(0)}%</Text>
              <Text className="font-sans-medium text-[13px] text-ink">{money(totals.vat)}</Text>
            </View>
          </View>
        </ScrollView>

        <View className="border-t border-line bg-background px-4 pt-3" style={{ paddingBottom: insets.bottom + 12 }}>
          <Pressable
            onPress={confirmSave}
            disabled={submitting}
            className={`h-[52px] items-center justify-center rounded-row bg-action ${submitting ? "opacity-50" : ""}`}
          >
            <Text className="font-sans-semibold text-[15px] text-action-ink">
              {submitting ? "Saving…" : editing ? "Resubmit for review" : "Save sale"}
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
