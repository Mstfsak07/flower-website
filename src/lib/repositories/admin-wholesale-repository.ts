import "server-only";

import { Prisma } from "@prisma/client";

import { env } from "@/lib/env";
import { prisma } from "@/lib/prisma";
import type {
  AdminWholesaleCatalogData,
  AdminWholesaleProduct,
  InquiryStatus,
  WholesaleInquiry,
  WholesaleSaleUnit,
} from "@/lib/types";

export type AdminWholesaleFilters = {
  search: string;
  categorySlug: string;
  active: "all" | "active" | "inactive";
};

export type AdminWholesaleProductInput = {
  productId: string;
  price: number | null;
  minimumOrderQuantity: number;
  packageQuantity: number;
  saleUnit: WholesaleSaleUnit;
  isActive: boolean;
};

export type AdminWholesaleProductPatch = Omit<Partial<AdminWholesaleProductInput>, "productId">;

export class AdminWholesaleRepositoryError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code: string,
  ) {
    super(message);
    this.name = "AdminWholesaleRepositoryError";
  }
}

function assertDatabaseConfigured() {
  if (env.isDemoMode) {
    throw new AdminWholesaleRepositoryError(
      "Veritabanı yapılandırılmadığı için toptan yönetimi kullanılamıyor.",
      503,
      "DATABASE_UNCONFIGURED",
    );
  }
}

function normalizeRepositoryError(error: unknown): never {
  if (error instanceof AdminWholesaleRepositoryError) throw error;
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
    throw new AdminWholesaleRepositoryError(
      "Bu ürün zaten toptan satışa açılmış.",
      409,
      "WHOLESALE_PRODUCT_EXISTS",
    );
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
    throw new AdminWholesaleRepositoryError(
      "Toptan ürün kaydı bulunamadı.",
      404,
      "WHOLESALE_PRODUCT_NOT_FOUND",
    );
  }
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    (error.code === "P2021" || error.code === "P2022")
  ) {
    throw new AdminWholesaleRepositoryError(
      "Toptan katalog migration'ı veritabanına uygulanmamış.",
      503,
      "WHOLESALE_MIGRATION_REQUIRED",
    );
  }
  if (error instanceof Prisma.PrismaClientInitializationError) {
    throw new AdminWholesaleRepositoryError(
      "Veritabanı bağlantısı kurulamadı.",
      503,
      "DATABASE_UNAVAILABLE",
    );
  }
  throw error;
}

function serializeWholesaleProduct(listing: {
  id: string;
  productId: string;
  price: Prisma.Decimal | null;
  minimumOrderQuantity: number;
  packageQuantity: number;
  saleUnit: WholesaleSaleUnit;
  isActive: boolean;
  updatedAt: Date;
  product: {
    name: string;
    sku: string;
    isActive: boolean;
    category: { id: string; name: string; slug: string };
  };
}): AdminWholesaleProduct {
  return {
    id: listing.id,
    productId: listing.productId,
    productName: listing.product.name,
    productSku: listing.product.sku,
    productIsActive: listing.product.isActive,
    categoryId: listing.product.category.id,
    categoryName: listing.product.category.name,
    categorySlug: listing.product.category.slug,
    price: listing.price?.toNumber() ?? null,
    minimumOrderQuantity: listing.minimumOrderQuantity,
    packageQuantity: listing.packageQuantity,
    saleUnit: listing.saleUnit,
    isActive: listing.isActive,
    updatedAt: listing.updatedAt.toISOString(),
  };
}

const wholesaleProductInclude = {
  product: { include: { category: true } },
} satisfies Prisma.WholesaleProductInclude;

export async function getAdminWholesaleCatalogRepo(
  filters: AdminWholesaleFilters,
): Promise<AdminWholesaleCatalogData> {
  assertDatabaseConfigured();
  try {
    const [listings, availableProducts, categories] = await Promise.all([
      prisma.wholesaleProduct.findMany({
        where: {
          ...(filters.active === "all" ? {} : { isActive: filters.active === "active" }),
          product: {
            is: {
              ...(filters.categorySlug ? { category: { slug: filters.categorySlug } } : {}),
              ...(filters.search
                ? {
                    OR: [
                      { name: { contains: filters.search, mode: "insensitive" } },
                      { sku: { contains: filters.search, mode: "insensitive" } },
                    ],
                  }
                : {}),
            },
          },
        },
        include: wholesaleProductInclude,
        orderBy: { updatedAt: "desc" },
      }),
      prisma.product.findMany({
        where: { wholesaleListing: { is: null } },
        select: {
          id: true,
          name: true,
          sku: true,
          isActive: true,
          categoryId: true,
          category: { select: { name: true } },
        },
        orderBy: { name: "asc" },
      }),
      prisma.category.findMany({
        select: { id: true, name: true, slug: true },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      }),
    ]);

    return {
      listings: listings.map(serializeWholesaleProduct),
      availableProducts: availableProducts.map((product) => ({
        id: product.id,
        name: product.name,
        sku: product.sku,
        isActive: product.isActive,
        categoryId: product.categoryId,
        categoryName: product.category.name,
      })),
      categories,
    };
  } catch (error) {
    normalizeRepositoryError(error);
  }
}

export async function createAdminWholesaleProductRepo(input: AdminWholesaleProductInput) {
  assertDatabaseConfigured();
  try {
    const product = await prisma.product.findUnique({ where: { id: input.productId }, select: { id: true } });
    if (!product) {
      throw new AdminWholesaleRepositoryError("Perakende ürün bulunamadı.", 404, "PRODUCT_NOT_FOUND");
    }
    const listing = await prisma.wholesaleProduct.create({
      data: input,
      include: wholesaleProductInclude,
    });
    return serializeWholesaleProduct(listing);
  } catch (error) {
    normalizeRepositoryError(error);
  }
}

export async function updateAdminWholesaleProductRepo(id: string, input: AdminWholesaleProductPatch) {
  assertDatabaseConfigured();
  try {
    const listing = await prisma.wholesaleProduct.update({
      where: { id },
      data: input,
      include: wholesaleProductInclude,
    });
    return serializeWholesaleProduct(listing);
  } catch (error) {
    normalizeRepositoryError(error);
  }
}

export async function deleteAdminWholesaleProductRepo(id: string) {
  assertDatabaseConfigured();
  try {
    await prisma.wholesaleProduct.delete({ where: { id } });
    return { id };
  } catch (error) {
    normalizeRepositoryError(error);
  }
}

function serializeInquiry(inquiry: {
  budget: Prisma.Decimal;
  city: string;
  companyName: string | null;
  createdAt: Date;
  details: string;
  district: string;
  email: string;
  eventDate: Date;
  eventType: string;
  fullName: string;
  id: string;
  phone: string;
  quantity: number;
  status: InquiryStatus;
  updatedAt: Date;
}): WholesaleInquiry {
  return {
    ...inquiry,
    budget: inquiry.budget.toNumber(),
    companyName: inquiry.companyName ?? undefined,
    createdAt: inquiry.createdAt.toISOString(),
    eventDate: inquiry.eventDate.toISOString().slice(0, 10),
    updatedAt: inquiry.updatedAt.toISOString(),
  };
}

export async function getAdminWholesaleInquiriesDbRepo() {
  assertDatabaseConfigured();
  try {
    const inquiries = await prisma.wholesaleInquiry.findMany({ orderBy: { createdAt: "desc" } });
    return inquiries.map(serializeInquiry);
  } catch (error) {
    normalizeRepositoryError(error);
  }
}

export async function updateAdminWholesaleInquiryStatusRepo(id: string, status: InquiryStatus) {
  assertDatabaseConfigured();
  try {
    const inquiry = await prisma.wholesaleInquiry.update({ where: { id }, data: { status } });
    return serializeInquiry(inquiry);
  } catch (error) {
    normalizeRepositoryError(error);
  }
}
