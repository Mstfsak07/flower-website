import type { Locale } from "./locale";
import type { Business } from "./business";

export function deliveryNotice(data: Business, locale: Locale) {
  const tr = locale === "tr";
  return [
    data.deliveryArea && (tr ? "Bölge — " : "Area — ") + data.deliveryArea,
    data.deliveryTime && (tr ? "Zaman — " : "Time — ") + data.deliveryTime,
    data.deliveryFee && (tr ? "Ücret — " : "Fee — ") + data.deliveryFee,
    tr ? "Antalya’da teslimat bölgesini, saati ve ücreti WhatsApp üzerinden teyit edin."
       : "Confirm the delivery area, time and fee in Antalya on WhatsApp.",
  ].filter(Boolean).join(" · ");
}
