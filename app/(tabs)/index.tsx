import { useEffect, useState } from "react";
import { View, Text, Pressable, FlatList } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { refreshCatalog, refreshProfile } from "@/lib/sync";
import type { CachedProduct } from "@/lib/db";
import { calcLine } from "@/lib/vat";
import { useTheme } from "@/context/theme-context";
import { useCart } from "@/context/cart-context";
import { Label, ScreenHeader, Stepper, money } from "@/components/pulse";

function initialOf(name: string): string {
  return name.trim().charAt(0).toUpperCase() || "?";
}

export default function NewSaleScreen() {
  const { colors, shadowOpacity } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [products, setProducts] = useState<CachedProduct[]>([]);
  const [shopName, setShopName] = useState<string | null>(null);
  const { cart, vatRate, addProduct, changeQuantity, quantityInCart } = useCart();

  useEffect(() => {
    refreshCatalog().then(setProducts);
    // Fetches when online: right after sign-in the cache is empty.
    refreshProfile().then((p) => setShopName(p?.shop.businessName ?? null));
  }, []);

  const total = cart.reduce((sum, line) => sum + calcLine(line.quantity, line.unitPrice, vatRate).valueAfterVat, 0);

  return (
    <View className="flex-1 bg-background">
      <ScreenHeader title="New sale" subtitle={shopName} topInset={insets.top} />

      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: cart.length > 0 ? 88 : 16, gap: 8 }}
        ListHeaderComponent={<Label style={{ marginTop: 4, marginBottom: 2 }}>Tap an item to add</Label>}
        renderItem={({ item }) => {
          const qty = quantityInCart(item.id);
          return (
            <Pressable
              onPress={() => addProduct(item)}
              className="flex-row items-center gap-3 rounded-row border border-line bg-surface px-3 py-2.5 active:bg-surface-2"
            >
              <View
                className={`h-10 w-10 items-center justify-center rounded-tile border ${
                  qty > 0 ? "border-transparent bg-brand-tint" : "border-line bg-surface-2"
                }`}
              >
                <Text className={`font-sans-semibold text-[15px] ${qty > 0 ? "text-brand-strong" : "text-ink-soft"}`}>
                  {initialOf(item.name)}
                </Text>
              </View>
              <View className="flex-1">
                <Text className="font-sans-medium text-[15px] text-ink">{item.name}</Text>
                <Text className="mt-0.5 font-mono text-xs text-ink-soft">
                  {money(item.unitPriceBeforeVat)} / {item.unitShortCode}
                </Text>
              </View>
              {qty > 0 ? (
                <Stepper onMinus={() => changeQuantity(item.id, -1)} onPlus={() => addProduct(item)}>
                  <Text className="min-w-7 text-center font-mono-semibold text-sm text-ink">{qty}</Text>
                </Stepper>
              ) : (
                <Pressable
                  onPress={() => addProduct(item)}
                  hitSlop={8}
                  accessibilityLabel={`Add ${item.name}`}
                  className="h-[34px] w-[34px] items-center justify-center rounded-full bg-brand"
                >
                  <Ionicons name="add" size={18} color={colors.brandInk} />
                </Pressable>
              )}
            </Pressable>
          );
        }}
        ListEmptyComponent={
          <Text className="py-6 font-sans text-[13px] text-ink-soft">
            No products yet. Connect once to load the catalog.
          </Text>
        }
      />

      {cart.length > 0 && (
        <Pressable
          onPress={() => router.push("/sale-review")}
          className="absolute bottom-3 left-4 right-4 h-14 flex-row items-center gap-3 rounded-full bg-brand px-2"
          style={{ elevation: 10, shadowColor: "#000", shadowOpacity, shadowRadius: 16, shadowOffset: { width: 0, height: 8 } }}
        >
          <View className="h-10 w-10 items-center justify-center rounded-full bg-brand-ink">
            <Text className="font-mono-semibold text-[15px] text-brand">{cart.length}</Text>
          </View>
          <Text className="flex-1 font-sans-semibold text-[15px] text-brand-ink">Review sale</Text>
          <Text className="font-mono-semibold text-[15px] text-brand-ink">{money(total)}</Text>
          <View className="h-10 w-10 items-center justify-center rounded-full bg-black/10">
            <Ionicons name="arrow-forward" size={18} color={colors.brandInk} />
          </View>
        </Pressable>
      )}
    </View>
  );
}
