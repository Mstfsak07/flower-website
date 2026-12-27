import { expect, it } from "vitest";

import { deliveryHeadline, deliverySchema, deliveryTexts, districtNames, emptyDelivery, neighbourhoodsByDistrict } from "./delivery";
import { amountText, parseAmount } from "./money";

it("lists every Antalya district with unique neighbourhoods", () => {
  expect(districtNames).toHaveLength(19);
  expect(Object.values(neighbourhoodsByDistrict).flat()).toHaveLength(917);
  for (const names of Object.values(neighbourhoodsByDistrict)) expect(new Set(names).size).toBe(names.length);
});

it("accepts only known places, slots and currencies", () => {
  const valid = { ...emptyDelivery, areas: { Kepez: { neighbourhoods: "all" as const, fee: 0 }, Muratpaşa: { neighbourhoods: ["Fener"], fee: 15050 } } };
  expect(deliverySchema.safeParse(valid).success).toBe(true);
  for (const bad of [
    { ...valid, areas: { Çankaya: { neighbourhoods: "all", fee: 0 } } },
    { ...valid, areas: { constructor: { neighbourhoods: "all", fee: 0 } } },
    { ...valid, areas: { Kepez: { neighbourhoods: ["Fener"], fee: 0 } } },
    { ...valid, areas: { Kepez: { neighbourhoods: [], fee: 0 } } },
    { ...valid, hours: ["03:00"] }, { ...valid, currency: "GBP" }, { ...valid, note: "{{token}}" },
  ]) expect(deliverySchema.safeParse(bad).success).toBe(false);
});

it("describes only what was entered", () => {
  expect(deliveryTexts(emptyDelivery, "tr")).toEqual({ area: "", time: "", fee: "", note: "", places: [] });
  expect(deliveryHeadline(emptyDelivery, "tr")).toBe("");
  const text = deliveryTexts({ ...emptyDelivery, areas: { Muratpaşa: { neighbourhoods: ["Fener"], fee: 15050 }, Kepez: { neighbourhoods: "all", fee: 0 }, Aksu: { neighbourhoods: "all", fee: null } }, hours: ["10:00 – 12:00", "08:00 – 10:00"], customHours: "Pazar 11:00 – 13:00" }, "tr");
  expect(text.area).toBe("Kepez (tüm mahalleler), Muratpaşa (Fener), Aksu (tüm mahalleler)");
  expect(text.time).toBe("08:00 – 10:00, 10:00 – 12:00, Pazar 11:00 – 13:00");
  expect(text.fee).toBe("Kepez ücretsiz, Muratpaşa ₺150,50");
});

it("reads amounts typed around the prefilled kuruş", () => {
  for (const [text, minor] of [[",00", null], ["", null], ["500,00", 50000], ["669,99", 66999], ["1.149,00", 114900], ["12.5", 1250], ["1149", 114900], ["0,00", 0], [",50", 50]] as const) expect(parseAmount(text), text).toBe(minor);
  for (const text of ["abc", "-5", ",00500", "1234567", "1,234"]) expect(parseAmount(text), text).toBeNaN();
  expect(amountText(66999)).toBe("669,99");
  expect(amountText(null)).toBe(",00");
  expect(parseAmount(amountText(114905))).toBe(114905);
});
