import Image from "next/image";
import Link from "next/link";
import { FilterX, Flower2, Package, Search } from "lucide-react";

import type { Locale } from "@/lib/locale";
import type { WholesaleCatalog, WholesaleSaleUnit } from "@/lib/types";
import { formatPrice } from "@/lib/utils";

const saleUnitLabels: Record<WholesaleSaleUnit, Record<Locale, string>> = {
  UNIT: { tr: "adet", en: "unit" },
  BUNCH: { tr: "demet", en: "bunch" },
  PACK: { tr: "paket", en: "pack" },
  BOX: { tr: "kutu", en: "box" },
};

type WholesaleCatalogSectionProps = {
  catalog: WholesaleCatalog;
  filters: { search: string; categorySlug: string };
  locale: Locale;
};

export function WholesaleCatalogSection({ catalog, filters, locale }: WholesaleCatalogSectionProps) {
  const tr = locale === "tr";
  const hasFilters = Boolean(filters.search || filters.categorySlug);
  const unavailable = catalog.status !== "ready";

  return (
    <section aria-labelledby="wholesale-catalog" className="border-y border-[#e8dfd5] bg-white/70 py-14 lg:py-20">
      <div className="mx-auto max-w-[1240px] px-5 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[.75fr_1.25fr] lg:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.22em] text-[#a52d26]">
              {tr ? "Aktif Toptan Ürünler" : "Active Wholesale Products"}
            </p>
            <h2 className="mt-3 font-noto-serif text-4xl font-semibold text-[#352c28] sm:text-5xl" id="wholesale-catalog">
              {tr ? "Toptan çiçek kataloğu" : "Wholesale flower catalog"}
            </h2>
          </div>
          <p className="max-w-2xl text-sm leading-7 text-[#6e6761] lg:justify-self-end">
            {tr
              ? "Yalnızca toptan satışa açılmış ürünler gösterilir. Fiyat bulunmayan ürünler için teklif talebi oluşturabilirsiniz."
              : "Only products enabled for wholesale are shown. You can request a quote when a price is not available."}
          </p>
        </div>

        <form action="/toptan" className="mt-8 grid gap-3 rounded-[1.5rem] border border-[#e5d9d1] bg-[#fcf9f4] p-4 md:grid-cols-[1fr_260px_auto]" method="get">
          <label className="relative">
            <span className="sr-only">{tr ? "Ürün ara" : "Search products"}</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[#8b7770]" />
            <input
              className="min-h-12 w-full rounded-full border border-[#dfd3ca] bg-white py-3 pl-11 pr-4 text-sm text-[#352c28] outline-none transition placeholder:text-[#9a8c85] focus:border-[#9e3a34] focus:ring-2 focus:ring-[#9e3a34]/15"
              defaultValue={filters.search}
              maxLength={100}
              name="q"
              placeholder={tr ? "Ürün adı veya SKU ara" : "Search product name or SKU"}
              type="search"
            />
          </label>
          <label>
            <span className="sr-only">{tr ? "Kategori" : "Category"}</span>
            <select
              className="min-h-12 w-full rounded-full border border-[#dfd3ca] bg-white px-4 text-sm text-[#352c28] outline-none transition focus:border-[#9e3a34] focus:ring-2 focus:ring-[#9e3a34]/15"
              defaultValue={filters.categorySlug}
              name="category"
            >
              <option value="">{tr ? "Tüm kategoriler" : "All categories"}</option>
              {catalog.categories.map((category) => (
                <option key={category.id} value={category.slug}>{category.name}</option>
              ))}
            </select>
          </label>
          <button className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#315944] px-6 text-sm font-bold text-white transition hover:bg-[#254a36] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#315944] focus-visible:ring-offset-2" type="submit">
            <Search className="size-4" />
            {tr ? "Filtrele" : "Filter"}
          </button>
        </form>

        {hasFilters ? (
          <div className="mt-4 flex justify-end">
            <Link className="inline-flex items-center gap-2 text-sm font-semibold text-[#7d211d] underline-offset-4 hover:underline" href="/toptan">
              <FilterX className="size-4" />
              {tr ? "Filtreleri temizle" : "Clear filters"}
            </Link>
          </div>
        ) : null}

        {catalog.items.length > 0 ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {catalog.items.map((item) => (
              <article className="overflow-hidden rounded-[1.6rem] border border-[#e8dfd5] bg-white shadow-[0_16px_40px_-30px_rgba(70,50,40,.3)]" key={item.id}>
                <div className="relative aspect-[4/3] overflow-hidden bg-[#edf3eb]">
                  {item.imageUrl ? (
                    <Image alt={item.imageAlt} className="object-cover" fill sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw" src={item.imageUrl} />
                  ) : (
                    <div className="grid h-full place-items-center text-[#5e7969]" role="img" aria-label={tr ? "Ürün görseli bulunmuyor" : "Product image unavailable"}>
                      <Flower2 className="size-14" strokeWidth={1.25} />
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#8d514c]">{item.category.name}</p>
                      <h3 className="mt-2 font-noto-serif text-2xl font-semibold text-[#352c28]">{item.name}</h3>
                    </div>
                    <span className="rounded-full bg-[#edf3eb] px-3 py-1 text-[10px] font-bold uppercase tracking-[.1em] text-[#315944]">{item.sku}</span>
                  </div>
                  {item.shortDescription ? <p className="mt-3 line-clamp-2 text-sm leading-6 text-[#6e6761]">{item.shortDescription}</p> : null}
                  <dl className="mt-5 grid grid-cols-2 gap-3 border-y border-[#eee3dc] py-4 text-xs text-[#6e6761]">
                    <div>
                      <dt>{tr ? "Minimum sipariş" : "Minimum order"}</dt>
                      <dd className="mt-1 font-bold text-[#352c28]">{item.minimumOrderQuantity} {saleUnitLabels[item.saleUnit][locale]}</dd>
                    </div>
                    <div>
                      <dt>{tr ? "Paket / demet adedi" : "Pack / bunch quantity"}</dt>
                      <dd className="mt-1 font-bold text-[#352c28]">{item.packageQuantity}</dd>
                    </div>
                  </dl>
                  <div className="mt-5 flex items-center justify-between gap-4">
                    <div>
                      <p className="font-noto-serif text-xl font-semibold text-[#7d211d]">
                        {item.price === null ? (tr ? "Fiyat İçin Teklif Al" : "Request a Price Quote") : formatPrice(item.price)}
                      </p>
                      {item.price !== null ? <p className="mt-1 text-xs text-[#7e736d]">/ {saleUnitLabels[item.saleUnit][locale]}</p> : null}
                    </div>
                    <a className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-full bg-[#aa2e28] px-4 text-xs font-bold text-white transition hover:bg-[#8d211d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#aa2e28] focus-visible:ring-offset-2" href="#teklif">
                      {tr ? "Teklif Al" : "Get a Quote"}
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-[1.6rem] border border-dashed border-[#d9cbc1] bg-[#fcf9f4] px-6 py-14 text-center">
            <Package className="mx-auto size-11 text-[#72877a]" strokeWidth={1.4} />
            <h3 className="mt-4 font-noto-serif text-2xl font-semibold text-[#352c28]">
              {unavailable
                ? (tr ? "Toptan katalog hazırlanıyor" : "Wholesale catalog is being prepared")
                : hasFilters
                  ? (tr ? "Filtrelere uygun ürün bulunamadı" : "No products match these filters")
                  : (tr ? "Aktif toptan ürün henüz bulunmuyor" : "No active wholesale products yet")}
            </h3>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-[#6e6761]">
              {tr
                ? "Güncel ürün ve uygunluk bilgisi için teklif formunu kullanabilirsiniz."
                : "Use the quote form for current product and availability information."}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
