"use client";

import { createContext, useContext, useMemo, useSyncExternalStore } from "react";
import { toast } from "sonner";

import type { WholesaleCatalogItem, WholesaleQuoteItem } from "@/lib/types";
import {
  buildWholesaleWhatsAppHref,
  getMinimumWholesaleQuantity,
  isValidWholesaleQuantity,
} from "@/lib/wholesale-quote";

const STORAGE_KEY = "riva-wholesale-quote-v1";
const STORAGE_VERSION = 1;
const EMPTY_QUOTE: WholesaleQuoteItem[] = [];
const quoteListeners = new Set<() => void>();
let cachedRawQuote: string | null | undefined;
let cachedQuoteItems: WholesaleQuoteItem[] = EMPTY_QUOTE;

type StoredQuote = {
  version: typeof STORAGE_VERSION;
  items: WholesaleQuoteItem[];
};

type WholesaleQuoteContextValue = {
  items: WholesaleQuoteItem[];
  totalQuantity: number;
  whatsappHref: string;
  addItem: (product: WholesaleCatalogItem, quantity: number) => void;
  updateQuantity: (wholesaleProductId: string, quantity: number) => void;
  removeItem: (wholesaleProductId: string) => void;
  clearItems: () => void;
};

const WholesaleQuoteContext = createContext<WholesaleQuoteContextValue | null>(null);

function isStoredQuoteItem(value: unknown): value is WholesaleQuoteItem {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<WholesaleQuoteItem>;
  return (
    typeof item.wholesaleProductId === "string" &&
    typeof item.productName === "string" &&
    ["UNIT", "BUNCH", "PACK", "BOX"].includes(item.saleUnit ?? "") &&
    typeof item.quantity === "number" &&
    typeof item.minimumOrderQuantity === "number" &&
    typeof item.packageQuantity === "number" &&
    isValidWholesaleQuantity(
      item.quantity,
      item.minimumOrderQuantity,
      item.packageQuantity,
    )
  );
}

function getStoredQuoteSnapshot(): WholesaleQuoteItem[] {
  try {
    const rawQuote = window.localStorage.getItem(STORAGE_KEY);
    if (rawQuote === cachedRawQuote) return cachedQuoteItems;
    cachedRawQuote = rawQuote;
    const parsed = JSON.parse(rawQuote ?? "null") as Partial<StoredQuote> | null;
    cachedQuoteItems = parsed?.version === STORAGE_VERSION && Array.isArray(parsed.items)
      ? parsed.items.filter(isStoredQuoteItem)
      : EMPTY_QUOTE;
    return cachedQuoteItems;
  } catch {
    cachedQuoteItems = EMPTY_QUOTE;
    return cachedQuoteItems;
  }
}

function subscribeToStoredQuote(listener: () => void) {
  quoteListeners.add(listener);
  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      cachedRawQuote = undefined;
      listener();
    }
  };
  window.addEventListener("storage", handleStorage);
  return () => {
    quoteListeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

function writeStoredQuote(items: WholesaleQuoteItem[]) {
  try {
    const storedQuote: StoredQuote = { version: STORAGE_VERSION, items };
    const rawQuote = JSON.stringify(storedQuote);
    window.localStorage.setItem(STORAGE_KEY, rawQuote);
    cachedRawQuote = rawQuote;
    cachedQuoteItems = items;
    quoteListeners.forEach((listener) => listener());
    return true;
  } catch {
    return false;
  }
}

export function WholesaleQuoteProvider({
  children,
  whatsappNumber,
}: {
  children: React.ReactNode;
  whatsappNumber: string;
}) {
  const items = useSyncExternalStore(
    subscribeToStoredQuote,
    getStoredQuoteSnapshot,
    () => EMPTY_QUOTE,
  );

  const value = useMemo<WholesaleQuoteContextValue>(() => {
    const totalQuantity = items.reduce((total, item) => total + item.quantity, 0);
    return {
      items,
      totalQuantity,
      whatsappHref: buildWholesaleWhatsAppHref(whatsappNumber, items),
      addItem(product, quantity) {
        if (
          !isValidWholesaleQuantity(
            quantity,
            product.minimumOrderQuantity,
            product.packageQuantity,
          )
        ) {
          toast.error("Miktar minimum sipariş ve paket kuralına uygun değil.");
          return;
        }

        const current = getStoredQuoteSnapshot();
        const existing = current.find((item) => item.wholesaleProductId === product.id);
        if (existing) {
          const nextQuantity = existing.quantity + quantity;
          const stored = writeStoredQuote(
            current.map((item) =>
              item.wholesaleProductId === product.id
                ? { ...item, quantity: nextQuantity }
                : item,
            ),
          );
          toast[stored ? "success" : "error"](
            stored ? "Teklif listesindeki miktar güncellendi." : "Teklif listesi kaydedilemedi.",
          );
          return;
        }

        const stored = writeStoredQuote([
            ...current,
            {
              wholesaleProductId: product.id,
              productName: product.name,
              saleUnit: product.saleUnit,
              quantity,
              minimumOrderQuantity: product.minimumOrderQuantity,
              packageQuantity: product.packageQuantity,
            },
        ]);
        toast[stored ? "success" : "error"](
          stored ? "Ürün teklif listesine eklendi." : "Teklif listesi kaydedilemedi.",
        );
      },
      updateQuantity(wholesaleProductId, quantity) {
        const current = getStoredQuoteSnapshot();
        writeStoredQuote(
          current.map((item) => {
            if (item.wholesaleProductId !== wholesaleProductId) return item;
            if (
              !isValidWholesaleQuantity(
                quantity,
                item.minimumOrderQuantity,
                item.packageQuantity,
              )
            ) {
              return item;
            }
            return { ...item, quantity };
          }),
        );
      },
      removeItem(wholesaleProductId) {
        writeStoredQuote(
          getStoredQuoteSnapshot().filter((item) => item.wholesaleProductId !== wholesaleProductId),
        );
        toast.message("Ürün teklif listesinden çıkarıldı.");
      },
      clearItems() {
        writeStoredQuote(EMPTY_QUOTE);
      },
    };
  }, [items, whatsappNumber]);

  return <WholesaleQuoteContext.Provider value={value}>{children}</WholesaleQuoteContext.Provider>;
}

export function useWholesaleQuote() {
  const value = useContext(WholesaleQuoteContext);
  if (!value) {
    throw new Error("useWholesaleQuote must be used within WholesaleQuoteProvider");
  }
  return value;
}

export function getInitialWholesaleQuantity(product: Pick<WholesaleCatalogItem, "minimumOrderQuantity" | "packageQuantity">) {
  return getMinimumWholesaleQuantity(product.minimumOrderQuantity, product.packageQuantity);
}
