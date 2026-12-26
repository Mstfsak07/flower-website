import type { Product } from "./types";
import snapshot from "./flower-prices.json";
import type { Locale } from "./locale";

const kurus: Record<string, number | null> = snapshot.priceKurus;

// A missing price is represented internally as 0, never as a free offer.
export function referencePrice(code: string) {
  return (kurus[code] ?? 0) / 100;
}

const formats = {
  tr: new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY" }),
  en: new Intl.NumberFormat("en-US", { style: "currency", currency: "TRY" }),
};

export function displayPrice(value: number, locale: Locale) {
  return value > 0 ? formats[locale].format(value) : locale === "tr" ? "Fiyat Sor" : "Ask for price";
}

// The legacy checkbox defaulted to true. Only an explicit approval of this
// exact amount in the new editor permits publication.
export function salePrice(product: Product) {
  const amount = product.approvedPrice;
  return product.confirmedPrice === true && amount === product.basePrice &&
    Number.isFinite(amount) && amount > 0 ? amount : null;
}

export function publicProduct(product: Product, writable: boolean): Product {
  const price = salePrice(product);
  return {
    ...product,
    basePrice: price ?? 0,
    approvedPrice: price ?? undefined,
    confirmedPrice: price !== null,
    compareAtPrice: undefined,
    costPrice: 0,
    availabilityUnknown: !writable || !product.stockTracking,
  };
}
