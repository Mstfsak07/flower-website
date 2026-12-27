import { z } from "zod";

import antalya from "./antalya.json";
import type { Locale } from "./locale";
import { currencies, formatMoney } from "./money";

export const deliveryKey = "riva:delivery";
export const neighbourhoodsByDistrict: Record<string, string[]> = antalya;
export const districtNames = Object.keys(antalya);
export const hourSlots = ["08:00 – 10:00", "10:00 – 12:00", "12:00 – 14:00", "14:00 – 16:00", "16:00 – 18:00", "18:00 – 20:00", "20:00 – 22:00"] as const;

const plainText = (max: number) => z.string().trim().max(max).regex(/^[^{}]*$/);

export const deliverySchema = z.strictObject({
  areas: z.record(z.string(), z.strictObject({
    neighbourhoods: z.union([z.literal("all"), z.array(z.string()).min(1)]),
    /** Minor units. 0 is free, null means it has not been stated. */
    fee: z.number().int().min(0).max(99999999).nullable(),
  })),
  currency: z.enum(currencies),
  hours: z.array(z.enum(hourSlots)),
  customHours: plainText(80),
  note: plainText(500),
}).superRefine((value, context) => {
  for (const [district, area] of Object.entries(value.areas)) {
    const known = Object.hasOwn(neighbourhoodsByDistrict, district) ? neighbourhoodsByDistrict[district] : null;
    if (!known || (area.neighbourhoods !== "all" && area.neighbourhoods.some((name) => !known.includes(name)))) {
      context.addIssue({ code: "custom", path: ["areas", district], message: "Bilinmeyen ilçe veya mahalle." });
    }
  }
});
export type Delivery = z.infer<typeof deliverySchema>;
export const emptyDelivery: Delivery = { areas: {}, currency: "TRY", hours: [], customHours: "", note: "" };

export type DeliveryTexts = {
  area: string;
  time: string;
  fee: string;
  note: string;
  places: { district: string; neighbourhoods: string; fee: string }[];
};

export function deliveryTexts(delivery: Delivery, locale: Locale): DeliveryTexts {
  const tr = locale === "tr";
  const everywhere = tr ? "tüm mahalleler" : "all neighbourhoods";
  const chosen = districtNames.filter((district) => delivery.areas[district]).map((district) => ({ district, ...delivery.areas[district] }));
  const feeText = (fee: number | null) => fee === null ? "" : fee === 0 ? (tr ? "ücretsiz" : "free") : formatMoney(fee / 100, delivery.currency, locale);
  return {
    area: chosen.map(({ district, neighbourhoods }) => `${district} (${neighbourhoods === "all" ? everywhere
      : neighbourhoods.length <= 3 ? neighbourhoods.join(", ")
      : neighbourhoods.length + (tr ? " mahalle" : " neighbourhoods")})`).join(", "),
    time: [...hourSlots.filter((slot) => delivery.hours.includes(slot)), delivery.customHours].filter(Boolean).join(", "),
    fee: chosen.filter(({ fee }) => fee !== null).map(({ district, fee }) => `${district} ${feeText(fee)}`).join(", "),
    note: delivery.note,
    places: chosen.map(({ district, neighbourhoods, fee }) => ({
      district,
      neighbourhoods: neighbourhoods === "all" ? everywhere : neighbourhoods.join(", "),
      fee: feeText(fee),
    })),
  };
}

/** One short line for the homepage bar. Empty when no district has been chosen. */
export function deliveryHeadline(delivery: Delivery, locale: Locale) {
  const tr = locale === "tr";
  const chosen = districtNames.filter((district) => delivery.areas[district]);
  if (!chosen.length) return "";
  const rest = chosen.length - 3;
  const where = chosen.slice(0, 3).join(", ") + (rest > 0 ? (tr ? ` ve ${rest} ilçe daha` : ` and ${rest} more`) : "");
  return (tr ? "Teslimat bölgelerimiz: " : "We deliver to: ") + where + (tr ? " · Saat ve ücreti WhatsApp’tan teyit edin." : " · Confirm time and fee on WhatsApp.");
}
