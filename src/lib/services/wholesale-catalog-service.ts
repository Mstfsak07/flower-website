import "server-only";

import { Prisma } from "@prisma/client";
import { z } from "zod";

import { env } from "@/lib/env";
import { getWholesaleCatalogRepo } from "@/lib/repositories/catalog-repository";
import type { WholesaleCatalog, WholesaleCatalogItem } from "@/lib/types";

const queryValueSchema = z.preprocess(
  (value) => (Array.isArray(value) ? value[0] : value),
  z.string().trim().max(100).optional().default(""),
);

const categoryQuerySchema = z.preprocess(
  (value) => (Array.isArray(value) ? value[0] : value),
  z.string().trim().max(120).regex(/^[a-z0-9-]*$/).optional().default(""),
);

const wholesaleCatalogQuerySchema = z.object({
  q: queryValueSchema,
  category: categoryQuerySchema,
});

const wholesaleCatalogItemSchema = z.object({
  id: z.string().min(1),
  productId: z.string().min(1),
  name: z.string().min(1),
  slug: z.string().min(1),
  shortDescription: z.string(),
  sku: z.string().min(1),
  imageUrl: z.string().min(1).optional(),
  imageAlt: z.string(),
  category: z.object({ id: z.string(), name: z.string(), slug: z.string() }),
  price: z.number().nonnegative().nullable(),
  minimumOrderQuantity: z.number().int().positive(),
  packageQuantity: z.number().int().positive(),
  saleUnit: z.enum(["UNIT", "BUNCH", "PACK", "BOX"]),
});

export function parseWholesaleCatalogQuery(raw: Record<string, string | string[] | undefined>) {
  const parsed = wholesaleCatalogQuerySchema.safeParse(raw);
  return parsed.success ? parsed.data : { q: "", category: "" };
}

export async function getWholesaleCatalog(filters: {
  search: string;
  categorySlug: string;
}): Promise<WholesaleCatalog> {
  if (env.isDemoMode) {
    return { categories: [], items: [], status: "database-unconfigured" };
  }

  try {
    const result = await getWholesaleCatalogRepo(filters);
    const items = result.items.map((listing): WholesaleCatalogItem => {
      const image = listing.product.images[0];
      return wholesaleCatalogItemSchema.parse({
        id: listing.id,
        productId: listing.productId,
        name: listing.product.name,
        slug: listing.product.slug,
        shortDescription: listing.product.shortDescription ?? "",
        sku: listing.product.sku,
        imageUrl: image?.imageUrl,
        imageAlt: image?.altText ?? listing.product.name,
        category: {
          id: listing.product.category.id,
          name: listing.product.category.name,
          slug: listing.product.category.slug,
        },
        price: listing.price === null ? null : listing.price.toNumber(),
        minimumOrderQuantity: listing.minimumOrderQuantity,
        packageQuantity: listing.packageQuantity,
        saleUnit: listing.saleUnit,
      });
    });

    return { categories: result.categories, items, status: "ready" };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      (error.code === "P2021" || error.code === "P2022")
    ) {
      return { categories: [], items: [], status: "migration-required" };
    }
    throw error;
  }
}
