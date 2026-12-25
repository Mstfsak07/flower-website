import { storefront } from "@/lib/live-flowers";
import type { MetadataRoute } from "next";

import { categories, contentPages } from "@/lib/data";
import { legalLinks } from "@/lib/site-config";
import { toAbsoluteUrl } from "@/lib/site-url";

export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await storefront();
  const uniqueRoutes = Array.from(
    new Set([
      "/",
      "/hakkimizda",
      "/iletisim",
      "/toptan",
      "/sss",
      "/magaza",
      "/aranjmanlar",
      ...legalLinks.map((link) => link.href),
      "/teslimat-ve-iade",
    ]),
  );

  const routes = uniqueRoutes.map((route) => ({
    url: toAbsoluteUrl(route),
    lastModified: new Date(),
  }));

  const categoryRoutes = categories.filter(category => products.some(product => product.catalogTags?.includes(category.slug) || product.categoryId === category.id)).map((category) => ({
    url: toAbsoluteUrl(`/kategori/${category.slug}`),
    lastModified: new Date(),
  }));

  const productRoutes = products.map((product) => ({
    url: toAbsoluteUrl(`/urun/${product.slug}`),
    lastModified: new Date(),
  }));

  const contentRoutes = contentPages.map((page) => ({
    url: toAbsoluteUrl(`/${page.slug}`),
    lastModified: new Date(),
  }));

  const entries = [...routes, ...categoryRoutes, ...productRoutes, ...contentRoutes];
  return [...new Map(entries.map(entry => [entry.url, entry])).values()];
}
