import type { Metadata } from "next";
import { storefront } from "@/lib/live-flowers";
import { StorefrontPage } from "@/components/botanical/catalog";
import { getLocale } from "@/lib/i18n";

export const metadata: Metadata = { title: "Çiçek Ara | Riva Çiçekçilik", robots: {index:false} };

export default async function ShopPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const {q} = await searchParams;
  const query = (Array.isArray(q) ? q[0] : q) ?? "";
  return <StorefrontPage products={await storefront()} key={query} locale={await getLocale()} initialQuery={query}/>;
}
