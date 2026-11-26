import { describe, expect, it } from "vitest";

import type { WholesaleQuoteItem } from "@/lib/types";
import {
  buildWholesaleWhatsAppHref,
  buildWholesaleWhatsAppMessage,
  getMinimumWholesaleQuantity,
  isValidWholesaleQuantity,
} from "@/lib/wholesale-quote";

const quoteItems: WholesaleQuoteItem[] = [
  {
    wholesaleProductId: "wholesale-rose",
    productName: "Kırmızı Gül",
    saleUnit: "BUNCH",
    quantity: 20,
    minimumOrderQuantity: 10,
    packageQuantity: 5,
  },
  {
    wholesaleProductId: "wholesale-orchid",
    productName: "Beyaz Orkide",
    saleUnit: "BOX",
    quantity: 4,
    minimumOrderQuantity: 3,
    packageQuantity: 2,
  },
];

describe("wholesale quantity rules", () => {
  it("rounds the minimum quantity up to a complete package", () => {
    expect(getMinimumWholesaleQuantity(10, 4)).toBe(12);
  });

  it("requires both the minimum and package multiple", () => {
    expect(isValidWholesaleQuantity(12, 10, 4)).toBe(true);
    expect(isValidWholesaleQuantity(10, 10, 4)).toBe(false);
    expect(isValidWholesaleQuantity(8, 10, 4)).toBe(false);
  });
});

describe("wholesale WhatsApp message", () => {
  it("includes product names, quantities and Turkish sale units without prices", () => {
    const message = buildWholesaleWhatsAppMessage(quoteItems);

    expect(message).toContain("Kırmızı Gül — 20 demet");
    expect(message).toContain("Beyaz Orkide — 4 kutu");
    expect(message).not.toMatch(/₺|TL|fiyat:\s*\d/i);
  });

  it("normalizes the configured number and encodes the message", () => {
    const href = buildWholesaleWhatsAppHref("+90 531 644 28 80", quoteItems);

    expect(href).toMatch(/^https:\/\/wa\.me\/905316442880\?text=/);
    expect(decodeURIComponent(href)).toContain("Kırmızı Gül — 20 demet");
  });
});
