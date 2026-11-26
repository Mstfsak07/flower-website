import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/env", () => ({ env: { isDemoMode: false } }));
vi.mock("@/lib/repositories/admin-repository", () => ({
  createWholesaleInquiryRepo: vi.fn(),
}));
vi.mock("@/lib/repositories/catalog-repository", () => ({
  getActiveWholesaleQuoteItemsRepo: vi.fn(),
}));

import { createWholesaleInquiryRepo } from "@/lib/repositories/admin-repository";
import { getActiveWholesaleQuoteItemsRepo } from "@/lib/repositories/catalog-repository";
import { createValidatedWholesaleInquiry } from "@/lib/services/wholesale-inquiry-service";

const inquiryInput = {
  budget: 10_000,
  city: "Antalya",
  companyName: "Test Firma",
  details: "Toptan çiçek teklifi için ayrıntılı talep.",
  district: "Kepez",
  email: "test@example.com",
  eventDate: "2026-12-15",
  eventType: "Toptan ürün",
  fullName: "Test Kullanıcı",
  items: [{ wholesaleProductId: "wholesale-1", quantity: 20 }],
  phone: "05310000000",
  quantity: 20,
};

describe("createValidatedWholesaleInquiry", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(createWholesaleInquiryRepo).mockImplementation(async (input) => ({ input }) as never);
  });

  it("rejects products that are not active wholesale listings", async () => {
    vi.mocked(getActiveWholesaleQuoteItemsRepo).mockResolvedValue([]);

    await expect(createValidatedWholesaleInquiry(inquiryInput)).rejects.toMatchObject({
      code: "INACTIVE_WHOLESALE_PRODUCT",
      status: 400,
    });
    expect(createWholesaleInquiryRepo).not.toHaveBeenCalled();
  });

  it("rejects quantities that do not match the database package rule", async () => {
    vi.mocked(getActiveWholesaleQuoteItemsRepo).mockResolvedValue([
      {
        id: "wholesale-1",
        minimumOrderQuantity: 10,
        packageQuantity: 6,
        product: { name: "Kırmızı Gül" },
        saleUnit: "BUNCH",
      },
    ]);

    await expect(createValidatedWholesaleInquiry(inquiryInput)).rejects.toMatchObject({
      code: "INVALID_WHOLESALE_QUANTITY",
      status: 400,
    });
    expect(createWholesaleInquiryRepo).not.toHaveBeenCalled();
  });

  it("persists canonical product details and the validated total quantity", async () => {
    vi.mocked(getActiveWholesaleQuoteItemsRepo).mockResolvedValue([
      {
        id: "wholesale-1",
        minimumOrderQuantity: 10,
        packageQuantity: 5,
        product: { name: "Kırmızı Gül" },
        saleUnit: "BUNCH",
      },
    ]);

    await createValidatedWholesaleInquiry({ ...inquiryInput, quantity: 999 });

    expect(createWholesaleInquiryRepo).toHaveBeenCalledWith(
      expect.objectContaining({
        details: expect.stringContaining("- Kırmızı Gül: 20 demet"),
        quantity: 20,
      }),
    );
  });
});
