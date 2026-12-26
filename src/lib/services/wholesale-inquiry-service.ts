import "server-only";

import { env } from "@/lib/env";
import { createWholesaleInquiryRepo } from "@/lib/repositories/admin-repository";
import { getActiveWholesaleQuoteItemsRepo } from "@/lib/repositories/catalog-repository";
import type { wholesaleInquirySchema } from "@/lib/schemas";
import { isValidWholesaleQuantity } from "@/lib/wholesale-quote";
import type { z } from "zod";

type WholesaleInquiryInput = z.infer<typeof wholesaleInquirySchema>;

const saleUnitLabels = {
  UNIT: "adet",
  BUNCH: "demet",
  PACK: "paket",
  BOX: "kutu",
} as const;

export class WholesaleInquiryError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code: string,
  ) {
    super(message);
    this.name = "WholesaleInquiryError";
  }
}

export async function createValidatedWholesaleInquiry(input: WholesaleInquiryInput) {
  if (env.isDemoMode) {
    throw new WholesaleInquiryError(
      "Talebiniz kaydedilemedi. Lütfen daha sonra tekrar deneyin.",
      503,
      "DATABASE_UNCONFIGURED",
    );
  }

  const { items, ...inquiryInput } = input;

  if (items.length === 0) {
    return createWholesaleInquiryRepo(inquiryInput);
  }

  const listings = await getActiveWholesaleQuoteItemsRepo(
    items.map((item) => item.wholesaleProductId),
  );
  const listingById = new Map(listings.map((listing) => [listing.id, listing]));

  const quoteLines = items.map((item) => {
    const listing = listingById.get(item.wholesaleProductId);
    if (!listing) {
      throw new WholesaleInquiryError(
        "Teklif listesindeki ürünlerden biri artık aktif değil.",
        400,
        "INACTIVE_WHOLESALE_PRODUCT",
      );
    }
    if (
      !isValidWholesaleQuantity(
        item.quantity,
        listing.minimumOrderQuantity,
        listing.packageQuantity,
      )
    ) {
      throw new WholesaleInquiryError(
        `${listing.product.name} için miktar minimum sipariş ve paket kurallarına uygun değil.`,
        400,
        "INVALID_WHOLESALE_QUANTITY",
      );
    }

    return {
      line: `- ${listing.product.name}: ${item.quantity} ${saleUnitLabels[listing.saleUnit]}`,
      quantity: item.quantity,
    };
  });

  const totalQuantity = quoteLines.reduce((total, item) => total + item.quantity, 0);
  const details = `${inquiryInput.details}\n\nTeklif listesi:\n${quoteLines.map((item) => item.line).join("\n")}`;

  return createWholesaleInquiryRepo({
    ...inquiryInput,
    details,
    quantity: totalQuantity,
  });
}
