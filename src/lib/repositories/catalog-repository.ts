import { categories, featuredProducts, getCategoryBySlug, getProductBySlug, products } from "@/lib/data";
import { env } from "@/lib/env";
import { prisma } from "@/lib/prisma";

export type WholesaleCatalogRepoFilters = {
  search: string;
  categorySlug: string;
};

export async function getCategoriesRepo() {
  if (env.isDemoMode) {
    return categories.filter((category) => category.isActive).sort((a, b) => a.sortOrder - b.sortOrder);
  }

  return prisma.category.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });
}

export async function getCategoryBySlugRepo(slug: string) {
  if (env.isDemoMode) {
    return getCategoryBySlug(slug) ?? null;
  }

  return prisma.category.findUnique({ where: { slug } });
}

export async function getProductsRepo() {
  if (env.isDemoMode) {
    return products.filter((product) => product.isActive);
  }

  return prisma.product.findMany({
    where: { isActive: true },
    include: {
      images: true,
      variants: true,
      options: { include: { values: true } },
    },
  });
}

export async function getFeaturedProductsRepo() {
  if (env.isDemoMode) {
    return featuredProducts;
  }

  return prisma.product.findMany({
    where: { isActive: true, isFeatured: true },
    include: {
      images: true,
      variants: true,
      options: { include: { values: true } },
    },
  });
}

export async function getProductBySlugRepo(slug: string) {
  if (env.isDemoMode) {
    return getProductBySlug(slug) ?? null;
  }

  return prisma.product.findUnique({
    where: { slug },
    include: {
      images: true,
      variants: true,
      options: { include: { values: true } },
    },
  });
}

export async function getWholesaleCatalogRepo(filters: WholesaleCatalogRepoFilters) {
  if (env.isDemoMode) {
    return { categories: [], items: [] };
  }

  const productFilter = {
    isActive: true,
    ...(filters.categorySlug ? { category: { slug: filters.categorySlug, isActive: true } } : {}),
    ...(filters.search
      ? {
          OR: [
            { name: { contains: filters.search, mode: "insensitive" as const } },
            { shortDescription: { contains: filters.search, mode: "insensitive" as const } },
            { sku: { contains: filters.search, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [items, wholesaleCategories] = await Promise.all([
    prisma.wholesaleProduct.findMany({
      where: {
        isActive: true,
        product: { is: productFilter },
      },
      include: {
        product: {
          include: {
            category: true,
            images: { orderBy: { sortOrder: "asc" }, take: 1 },
          },
        },
      },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.category.findMany({
      where: {
        isActive: true,
        products: {
          some: {
            isActive: true,
            wholesaleListing: { is: { isActive: true } },
          },
        },
      },
      select: { id: true, name: true, slug: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    }),
  ]);

  return { categories: wholesaleCategories, items };
}

export async function getActiveWholesaleQuoteItemsRepo(wholesaleProductIds: string[]) {
  if (env.isDemoMode || wholesaleProductIds.length === 0) {
    return [];
  }

  return prisma.wholesaleProduct.findMany({
    where: {
      id: { in: wholesaleProductIds },
      isActive: true,
      product: { is: { isActive: true } },
    },
    select: {
      id: true,
      minimumOrderQuantity: true,
      packageQuantity: true,
      saleUnit: true,
      product: { select: { name: true } },
    },
  });
}
