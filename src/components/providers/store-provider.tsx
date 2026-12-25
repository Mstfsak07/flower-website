"use client";

import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";

import { getProductById, seedOrders } from "@/lib/data";
import type { CartItem, Order } from "@/lib/types";

type StoreContextValue = {
  cart: CartItem[];
  orders: Order[];
  hydrated: boolean;
  addToCart: (item: Omit<CartItem, "id">) => void;
  removeFromCart: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  recordOrder: (order: Order) => void;
};

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_KEY = "riva-cart-v2";
const ORDER_KEY = "cicekci-orders";

function readStorage<T>(key: string, fallback: T) {
  if (typeof window === "undefined") {
    return fallback;
  }

  const raw = window.localStorage.getItem(key);
  if (!raw) {
    return fallback;
  }

  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>(() => readStorage<CartItem[]>(CART_KEY, []));
  const [orders, setOrders] = useState<Order[]>(() => readStorage<Order[]>(ORDER_KEY, seedOrders));
  const hydrated = useSyncExternalStore(
    () => () => undefined,
    () => true,
    () => false,
  );

  useEffect(() => {
    window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    window.localStorage.setItem(ORDER_KEY, JSON.stringify(orders));
  }, [orders]);

  const value = useMemo<StoreContextValue>(
    () => ({
      cart,
      orders,
      hydrated,
      addToCart(item) {
        const product = getProductById(item.productId);
        if (!product || product.quoteOnly || product.basePrice <= 0) return;
        setCart((current) => {
          const existing = current.find(
            (entry) =>
              entry.productId === item.productId &&
              entry.variantId === item.variantId &&
              JSON.stringify(entry.selectedOptions) === JSON.stringify(item.selectedOptions),
          );

          if (existing) {
            toast.success("Sepetteki urun guncellendi.");
            return current.map((entry) =>
              entry.id === existing.id
                ? { ...entry, quantity: entry.quantity + item.quantity, note: item.note }
                : entry,
            );
          }

          toast.success("Urun sepete eklendi.");
          return [...current, { ...item, id: crypto.randomUUID() }];
        });
      },
      removeFromCart(itemId) {
        setCart((current) => current.filter((item) => item.id !== itemId));
        toast.message("Urun sepetten kaldirildi.");
      },
      updateQuantity(itemId, quantity) {
        setCart((current) =>
          current.map((item) =>
            item.id === itemId ? { ...item, quantity: Math.max(1, quantity) } : item,
          ),
        );
      },
      clearCart() {
        setCart([]);
      },
      recordOrder(order) {
        setOrders((current) => [order, ...current.filter((entry) => entry.orderNumber !== order.orderNumber)]);
        setCart([]);
        toast.success("Siparis olusturuldu.");
      },
    }),
    [cart, hydrated, orders],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const value = useContext(StoreContext);
  if (!value) {
    throw new Error("useStore must be used within StoreProvider");
  }

  return value;
}
