import { pageMetadata } from "@/lib/page-metadata";
export const metadata = pageMetadata("/toptan", "Antalya’da Toptan Çiçek ve Teklif",
  "İşletmeniz, düğününüz veya etkinliğiniz için toptan çiçek seçeneklerini inceleyin. Tarih ve miktar bilgisiyle teklif isteyin.");
import { WholesalePage } from "@/components/botanical/wholesale-page";
import { getLocale } from "@/lib/i18n";
import { getWholesaleCatalog, parseWholesaleCatalogQuery } from "@/lib/services/wholesale-catalog-service";

type WholesaleRouteProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function WholesaleRoute({ searchParams }: WholesaleRouteProps) {
  const [locale, rawSearchParams] = await Promise.all([getLocale(), searchParams]);
  const filters = parseWholesaleCatalogQuery(rawSearchParams);
  const catalog = await getWholesaleCatalog({
    search: filters.q,
    categorySlug: filters.category,
  });

  return (
    <WholesalePage
      catalog={catalog}
      filters={{ search: filters.q, categorySlug: filters.category }}
      locale={locale}
    />
  );
}
