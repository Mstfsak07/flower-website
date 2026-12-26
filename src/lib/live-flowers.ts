import "server-only";
import { publicProduct } from "./flower-prices";
import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { products } from "@/lib/data";
import type { Product } from "@/lib/types";
import { mergeCatalog } from "@/lib/flower-stock";

export const itemPrefix = "riva:flower:";
export const mediaPrefix = "riva:photo:";
export const mediaPath = "/api/flower-photo/";

export const readCatalog = cache(async () => {
  if (!process.env.DATABASE_URL) return { items: products, writable: false };
  try {
    const records = await prisma.siteSetting.findMany({
      where: {key: {startsWith: itemPrefix}}, select: {value:true},
    });
    const items = mergeCatalog(products, records.map(entry => JSON.parse(entry.value) as Product));
    return {items, writable:true};
  } catch {
    console.error("Flower catalog storage unavailable");
    return {items:products, writable:false};
  }
});

export async function storefront() {
  const {items, writable} = await readCatalog();
  return items.filter(p => p.isActive && p.images.length > 0).map(p =>
    publicProduct(p, writable)
  );
}
