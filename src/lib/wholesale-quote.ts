import type { WholesaleQuoteItem, WholesaleSaleUnit } from "@/lib/types";

const turkishSaleUnitLabels: Record<WholesaleSaleUnit, string> = {
  UNIT: "adet",
  BUNCH: "demet",
  PACK: "paket",
  BOX: "kutu",
};

export function getMinimumWholesaleQuantity(minimumOrderQuantity: number, packageQuantity: number) {
  return Math.ceil(minimumOrderQuantity / packageQuantity) * packageQuantity;
}

export function isValidWholesaleQuantity(
  quantity: number,
  minimumOrderQuantity: number,
  packageQuantity: number,
) {
  return (
    Number.isInteger(quantity) &&
    quantity >= getMinimumWholesaleQuantity(minimumOrderQuantity, packageQuantity) &&
    quantity % packageQuantity === 0
  );
}

export function buildWholesaleWhatsAppMessage(items: WholesaleQuoteItem[]) {
  const productLines = items.map(
    (item, index) =>
      `${index + 1}. ${item.productName} — ${item.quantity} ${turkishSaleUnitLabels[item.saleUnit]}`,
  );

  return [
    "Merhaba Riva Çiçekçilik, aşağıdaki toptan ürünler için teklif almak istiyorum:",
    "",
    ...productLines,
    "",
    "Uygunluk ve teklif bilgisi paylaşabilir misiniz?",
  ].join("\n");
}

export function buildWholesaleWhatsAppHref(number: string, items: WholesaleQuoteItem[]) {
  const normalizedNumber = number.replace(/\D/g, "");
  return `https://wa.me/${normalizedNumber}?text=${encodeURIComponent(buildWholesaleWhatsAppMessage(items))}`;
}
