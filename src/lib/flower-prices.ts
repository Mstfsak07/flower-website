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
  return value > 0 ? formats[locale].format(value) : locale === "tr" ? "Fiyat sor" : "Ask for price";
}
