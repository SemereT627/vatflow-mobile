import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { getCachedCatalog, type CachedProduct, type PendingSale, type SaleCartItem } from "@/lib/db";
import { refreshProfile } from "@/lib/sync";
import { useAuth } from "@/context/auth-context";
import { DEFAULT_VAT_RATE } from "@/lib/vat";

/** Set while fixing a receipt an admin sent back — saving resubmits it. */
export type EditingSale = { clientId: string; serverId: string; saleDate: string; reviewNote: string | null };

type CartContextValue = {
  cart: SaleCartItem[];
  editing: EditingSale | null;
  loadForEdit: (sale: PendingSale) => Promise<void>;
  receiptNumber: string;
  buyerName: string;
  buyerTin: string;
  vatRate: number;
  setReceiptNumber: (value: string) => void;
  setBuyerName: (value: string) => void;
  setBuyerTin: (value: string) => void;
  addProduct: (product: CachedProduct) => void;
  changeQuantity: (productId: string, delta: number) => void;
  commitLineQuantity: (productId: string, text: string) => void;
  updateLineDescription: (productId: string, description: string) => void;
  updateLinePrice: (productId: string, priceText: string) => void;
  quantityInCart: (productId: string) => number;
  resetSale: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

/** Parses a typed number, accepting "," as the decimal separator (some Android
 * keypads). */
function parseDecimal(text: string): number {
  return parseFloat(text.trim().replace(",", "."));
}

/** Quantities keep up to 3 decimals (e.g. 12.345 m²). */
function roundQuantity(n: number): number {
  return Math.round(n * 1000) / 1000;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<SaleCartItem[]>([]);
  const [editing, setEditing] = useState<EditingSale | null>(null);
  const [receiptNumber, setReceiptNumber] = useState("");
  const [buyerName, setBuyerName] = useState("");
  const [buyerTin, setBuyerTin] = useState("");
  const [vatRate, setVatRate] = useState(DEFAULT_VAT_RATE);

  // Per signed-in user, not once per app start: the cache is cleared on sign-out.
  const userId = useAuth().session?.user.id;
  useEffect(() => {
    if (!userId) return;
    refreshProfile().then((p) => {
      if (p) setVatRate(p.shop.vatRate);
    });
  }, [userId]);

  function addProduct(product: CachedProduct) {
    setCart((prev) => {
      const existing = prev.find((line) => line.productId === product.id);
      if (existing) {
        return prev.map((line) =>
          line.productId === product.id ? { ...line, quantity: line.quantity + 1 } : line
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          description: product.name,
          unitOfMeasure: product.unitOfMeasure,
          unitShortCode: product.unitShortCode,
          quantity: 1,
          unitPrice: product.unitPriceBeforeVat,
        },
      ];
    });
  }

  function changeQuantity(productId: string, delta: number) {
    setCart((prev) =>
      prev
        .map((line) =>
          line.productId === productId
            ? { ...line, quantity: roundQuantity(line.quantity + delta) }
            : line
        )
        .filter((line) => line.quantity > 0)
    );
  }

  function commitLineQuantity(productId: string, text: string) {
    const quantity = roundQuantity(parseDecimal(text));
    if (Number.isFinite(quantity) && quantity > 0) {
      setCart((prev) => prev.map((line) => (line.productId === productId ? { ...line, quantity } : line)));
    }
  }

  function updateLineDescription(productId: string, description: string) {
    setCart((prev) => prev.map((line) => (line.productId === productId ? { ...line, description } : line)));
  }

  function updateLinePrice(productId: string, priceText: string) {
    setCart((prev) =>
      prev.map((line) => (line.productId === productId ? { ...line, unitPrice: parseDecimal(priceText) || 0 } : line))
    );
  }

  function quantityInCart(productId: string): number {
    return cart.find((line) => line.productId === productId)?.quantity ?? 0;
  }

  async function loadForEdit(sale: PendingSale) {
    if (!sale.serverId) return;
    // Unit labels aren't stored with queued sales; take them from the catalog.
    const catalog = await getCachedCatalog();
    const shortCodes = new Map(catalog.map((p) => [p.id, p.unitShortCode]));
    setCart(
      sale.items.map((item) => ({
        ...item,
        unitShortCode: item.productId ? shortCodes.get(item.productId) : undefined,
      }))
    );
    setReceiptNumber(sale.vatReceiptNumber);
    setBuyerName(sale.buyerName ?? "");
    setBuyerTin(sale.buyerTin ?? "");
    setEditing({ clientId: sale.clientId, serverId: sale.serverId, saleDate: sale.saleDate, reviewNote: sale.reviewNote });
  }

  function resetSale() {
    setEditing(null);
    setCart([]);
    setReceiptNumber("");
    setBuyerName("");
    setBuyerTin("");
  }

  return (
    <CartContext.Provider
      value={{
        cart,
        editing,
        loadForEdit,
        receiptNumber,
        buyerName,
        buyerTin,
        vatRate,
        setReceiptNumber,
        setBuyerName,
        setBuyerTin,
        addProduct,
        changeQuantity,
        commitLineQuantity,
        updateLineDescription,
        updateLinePrice,
        quantityInCart,
        resetSale,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
