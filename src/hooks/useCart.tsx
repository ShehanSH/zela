import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { CartItem } from "../types/product";

const STORAGE_KEY = "zelaCartItems";

type CartContextValue = {
  items: CartItem[];
  count: number;
  add: (productId: string, size?: string, quantity?: number) => void;
  setQuantity: (productId: string, size: string | undefined, quantity: number) => void;
  remove: (productId: string, size?: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function sameLine(a: CartItem, productId: string, size?: string) {
  return a.productId === productId && (a.size ?? "") === (size ?? "");
}

function readStored(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is CartItem =>
        typeof entry === "object" &&
        entry !== null &&
        typeof (entry as CartItem).productId === "string" &&
        typeof (entry as CartItem).quantity === "number",
    );
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    setItems(readStored());
  }, []);

  const persist = useCallback((next: CartItem[]) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setItems(next);
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      count: items.reduce((sum, item) => sum + item.quantity, 0),
      add: (productId, size, quantity = 1) => {
        const existing = items.find((item) => sameLine(item, productId, size));
        const next = existing
          ? items.map((item) =>
              sameLine(item, productId, size) ? { ...item, quantity: item.quantity + quantity } : item,
            )
          : [...items, { productId, size, quantity }];
        persist(next);
      },
      setQuantity: (productId, size, quantity) => {
        const next =
          quantity <= 0
            ? items.filter((item) => !sameLine(item, productId, size))
            : items.map((item) => (sameLine(item, productId, size) ? { ...item, quantity } : item));
        persist(next);
      },
      remove: (productId, size) => persist(items.filter((item) => !sameLine(item, productId, size))),
      clear: () => persist([]),
    }),
    [items, persist],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }
  return context;
}
