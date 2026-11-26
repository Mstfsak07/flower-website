import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  requireAdmin: vi.fn(),
  getCatalog: vi.fn(),
  createListing: vi.fn(),
  updateListing: vi.fn(),
  deleteListing: vi.fn(),
  updateInquiry: vi.fn(),
}));

vi.mock("@/lib/admin-guard", () => ({ requireAdmin: mocks.requireAdmin }));
vi.mock("@/lib/repositories/admin-wholesale-repository", () => ({
  AdminWholesaleRepositoryError: class AdminWholesaleRepositoryError extends Error {},
  getAdminWholesaleCatalogRepo: mocks.getCatalog,
  createAdminWholesaleProductRepo: mocks.createListing,
  updateAdminWholesaleProductRepo: mocks.updateListing,
  deleteAdminWholesaleProductRepo: mocks.deleteListing,
  updateAdminWholesaleInquiryStatusRepo: mocks.updateInquiry,
}));

import { PATCH as patchInquiry } from "@/app/api/admin/wholesale-inquiries/[id]/route";
import { DELETE, PATCH } from "@/app/api/admin/wholesale-products/[id]/route";
import { GET, POST } from "@/app/api/admin/wholesale-products/route";

const validInput = {
  productId: "product-1",
  price: null,
  minimumOrderQuantity: 12,
  packageQuantity: 4,
  saleUnit: "BUNCH",
  isActive: true,
};

function jsonRequest(url: string, method: string, body?: unknown) {
  return new Request(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

function deniedResponse() {
  return Response.json({ message: "Unauthorized" }, { status: 401 }) as never;
}

describe("admin wholesale product routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.requireAdmin.mockReturnValue(null);
  });

  it.each([
    ["GET", () => GET(new Request("http://localhost/api/admin/wholesale-products"))],
    ["POST", () => POST(jsonRequest("http://localhost/api/admin/wholesale-products", "POST", validInput))],
    ["PATCH", () => PATCH(jsonRequest("http://localhost/api/admin/wholesale-products/listing-1", "PATCH", { isActive: false }), { params: Promise.resolve({ id: "listing-1" }) })],
    ["DELETE", () => DELETE(new Request("http://localhost/api/admin/wholesale-products/listing-1", { method: "DELETE" }), { params: Promise.resolve({ id: "listing-1" }) })],
  ])("rejects unauthorized %s requests", async (_method, callRoute) => {
    mocks.requireAdmin.mockReturnValue(deniedResponse());
    const response = await callRoute();
    expect(response.status).toBe(401);
    expect(mocks.getCatalog).not.toHaveBeenCalled();
    expect(mocks.createListing).not.toHaveBeenCalled();
    expect(mocks.updateListing).not.toHaveBeenCalled();
    expect(mocks.deleteListing).not.toHaveBeenCalled();
  });

  it("lists filtered wholesale products from the repository", async () => {
    mocks.getCatalog.mockResolvedValue({ listings: [], availableProducts: [], categories: [] });
    const response = await GET(new Request("http://localhost/api/admin/wholesale-products?q=gul&active=active"));
    expect(response.status).toBe(200);
    expect(mocks.getCatalog).toHaveBeenCalledWith({ search: "gul", categorySlug: "", active: "active" });
  });

  it("validates and creates a nullable-price wholesale listing", async () => {
    mocks.createListing.mockResolvedValue({ id: "listing-1", ...validInput });
    const response = await POST(jsonRequest("http://localhost/api/admin/wholesale-products", "POST", validInput));
    expect(response.status).toBe(201);
    expect(mocks.createListing).toHaveBeenCalledWith(validInput);
  });

  it("rejects invalid create payloads before repository access", async () => {
    const response = await POST(jsonRequest("http://localhost/api/admin/wholesale-products", "POST", { ...validInput, packageQuantity: 0 }));
    expect(response.status).toBe(400);
    expect(mocks.createListing).not.toHaveBeenCalled();
  });

  it("updates and removes only the wholesale listing", async () => {
    mocks.updateListing.mockResolvedValue({ id: "listing-1", isActive: false });
    const patchResponse = await PATCH(
      jsonRequest("http://localhost/api/admin/wholesale-products/listing-1", "PATCH", { isActive: false }),
      { params: Promise.resolve({ id: "listing-1" }) },
    );
    expect(patchResponse.status).toBe(200);
    expect(mocks.updateListing).toHaveBeenCalledWith("listing-1", { isActive: false });

    mocks.deleteListing.mockResolvedValue({ id: "listing-1" });
    const deleteResponse = await DELETE(
      new Request("http://localhost/api/admin/wholesale-products/listing-1", { method: "DELETE" }),
      { params: Promise.resolve({ id: "listing-1" }) },
    );
    expect(deleteResponse.status).toBe(200);
    expect(mocks.deleteListing).toHaveBeenCalledWith("listing-1");
  });
});

describe("admin wholesale inquiry status route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.requireAdmin.mockReturnValue(null);
  });

  it("requires admin authorization", async () => {
    mocks.requireAdmin.mockReturnValue(deniedResponse());
    const response = await patchInquiry(
      jsonRequest("http://localhost/api/admin/wholesale-inquiries/inquiry-1", "PATCH", { status: "QUOTED" }),
      { params: Promise.resolve({ id: "inquiry-1" }) },
    );
    expect(response.status).toBe(401);
    expect(mocks.updateInquiry).not.toHaveBeenCalled();
  });

  it("validates and persists an existing inquiry status", async () => {
    mocks.updateInquiry.mockResolvedValue({ id: "inquiry-1", status: "QUOTED" });
    const response = await patchInquiry(
      jsonRequest("http://localhost/api/admin/wholesale-inquiries/inquiry-1", "PATCH", { status: "QUOTED" }),
      { params: Promise.resolve({ id: "inquiry-1" }) },
    );
    expect(response.status).toBe(200);
    expect(mocks.updateInquiry).toHaveBeenCalledWith("inquiry-1", "QUOTED");
  });

  it("rejects unsupported inquiry statuses", async () => {
    const response = await patchInquiry(
      jsonRequest("http://localhost/api/admin/wholesale-inquiries/inquiry-1", "PATCH", { status: "PAID" }),
      { params: Promise.resolve({ id: "inquiry-1" }) },
    );
    expect(response.status).toBe(400);
    expect(mocks.updateInquiry).not.toHaveBeenCalled();
  });
});
