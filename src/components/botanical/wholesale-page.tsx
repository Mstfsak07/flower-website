import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CalendarRange,
  ClipboardList,
  Flower2,
  MessageSquareText,
} from "lucide-react";

import { WholesaleCatalogSection } from "@/components/botanical/wholesale-catalog-section";
import { WholesaleQuoteList } from "@/components/botanical/wholesale-quote-list";
import { WholesaleQuoteProvider } from "@/components/providers/wholesale-quote-provider";
import { WholesaleFormView } from "@/components/wholesale-form-view";
import type { Locale } from "@/lib/locale";
import { getWhatsAppNumber } from "@/lib/site-config";
import type { WholesaleCatalog } from "@/lib/types";

const categoryCards = [
  {
    image: "/riva-catalog/hd/vbt1798.png",
    title: { tr: "Kesme Çiçekler", en: "Cut Flowers" },
    description: {
      tr: "Tür, renk ve kullanım amacına göre planlanan çiçek seçenekleri.",
      en: "Flower options planned around variety, color and intended use.",
    },
  },
  {
    image: "/riva-catalog/hd/vbt1520.png",
    title: { tr: "Buket ve Aranjmanlar", en: "Bouquets and Arrangements" },
    description: {
      tr: "Kurumsal gönderim ve çoklu ihtiyaçlar için birlikte belirlenen tasarımlar.",
      en: "Designs defined together for corporate gifting and multiple-order needs.",
    },
  },
  {
    image: "/riva-catalog/hd/vbt1430.png",
    title: { tr: "Mekan Çiçekleri", en: "Venue Flowers" },
    description: {
      tr: "Ofis, mağaza, otel ve karşılama alanları için mekana uyumlu seçimler.",
      en: "Venue-aware selections for offices, shops, hotels and reception areas.",
    },
  },
  {
    image: "/riva-catalog/hd/cprm211.png",
    title: { tr: "Organizasyon Çiçekleri", en: "Event Flowers" },
    description: {
      tr: "Düğün, davet, açılış ve etkinlik brieflerine göre şekillenen çiçek çalışmaları.",
      en: "Floral work shaped around wedding, opening and event briefs.",
    },
  },
] as const;

const benefitCards = [
  {
    icon: ClipboardList,
    title: { tr: "İhtiyaca göre planlama", en: "Needs-based planning" },
    description: {
      tr: "Ürün türü, adet, tarih ve kullanım alanı teklif öncesinde birlikte netleştirilir.",
      en: "Product type, quantity, date and intended setting are clarified before the quote.",
    },
  },
  {
    icon: MessageSquareText,
    title: { tr: "Tek iletişim akışı", en: "One communication flow" },
    description: {
      tr: "Tasarım, teslimat ve olası düzenlemeler aynı talep üzerinden değerlendirilir.",
      en: "Design, delivery and possible revisions are reviewed through the same request.",
    },
  },
  {
    icon: CalendarRange,
    title: { tr: "Tarih ve teslimat uyumu", en: "Date and delivery alignment" },
    description: {
      tr: "Uygunluk ve teslimat ayrıntıları, talep edilen tarih ve bölgeye göre teyit edilir.",
      en: "Availability and delivery details are confirmed for the requested date and area.",
    },
  },
  {
    icon: Building2,
    title: { tr: "İşletmeye özel kapsam", en: "Business-specific scope" },
    description: {
      tr: "Tek seferlik veya düzenli ihtiyaçların kapsamı işletmenin briefine göre oluşturulur.",
      en: "One-off or recurring needs are scoped according to the business brief.",
    },
  },
] as const;

type WholesalePageProps = {
  catalog: WholesaleCatalog;
  filters: { search: string; categorySlug: string };
  locale: Locale;
};

export function WholesalePage({ catalog, filters, locale }: WholesalePageProps) {
  const tr = locale === "tr";

  return (
    <WholesaleQuoteProvider whatsappNumber={getWhatsAppNumber()}>
      <div className="overflow-hidden bg-[#fcf9f4] text-[#221a1a]">
      <section className="mx-auto max-w-[1240px] px-5 py-10 lg:px-8 lg:py-16">
        <div className="grid overflow-hidden rounded-[2rem] border border-[#e8dfd5] bg-white shadow-[0_24px_70px_-42px_rgba(70,50,40,.28)] lg:min-h-[590px] lg:grid-cols-[.95fr_1.05fr]">
          <div className="relative z-10 flex flex-col justify-center px-6 py-10 sm:px-10 lg:px-14 lg:py-14">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#d4dfd5] bg-[#e2eae3] px-4 py-2 text-[11px] font-bold uppercase tracking-[.14em] text-[#31513f]">
              <Flower2 className="size-4" />
              {tr ? "Riva Toptan Çiçek" : "Riva Wholesale Flowers"}
            </span>
            <h1 className="mt-6 max-w-2xl font-noto-serif text-[42px] font-semibold leading-[1.04] tracking-[-.03em] text-[#881414] sm:text-5xl lg:text-[62px]">
              {tr ? (
                <>İşletmeniz için <i className="font-normal">özenle planlanan</i> çiçekler.</>
              ) : (
                <>Flowers <i className="font-normal">thoughtfully planned</i> for your business.</>
              )}
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-7 text-[#6e6259] sm:text-base">
              {tr
                ? "İşletme, kurumsal gönderim ve organizasyon ihtiyaçlarınızı ürün, adet, tarih ve teslimat ayrıntılarıyla birlikte değerlendiriyoruz."
                : "We review business, corporate gifting and event needs together with product, quantity, date and delivery details."}
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <a className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#aa2e28] px-7 text-sm font-bold text-white shadow-[0_10px_28px_-16px_rgba(170,46,40,.7)] transition hover:-translate-y-0.5 hover:bg-[#8d211d]" href="#teklif">
                {tr ? "Teklif Talebi Oluştur" : "Create a Quote Request"}
                <ArrowRight className="size-4" />
              </a>
              <Link className="inline-flex min-h-12 items-center justify-center rounded-full border border-[#dfd3ca] bg-[#f7f1ec] px-7 text-sm font-bold text-[#59413e] transition hover:bg-white" href="/iletisim">
                {tr ? "Atölyeye Ulaşın" : "Contact the Atelier"}
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-2 border-t border-[#eee3dc] pt-6 text-[11px] font-bold uppercase tracking-[.12em] text-[#59665d]">
              {[tr ? "İşletmeler" : "Businesses", tr ? "Organizasyonlar" : "Events", tr ? "Düzenli Alımlar" : "Recurring Needs"].map((item) => (
                <span className="rounded-full bg-[#edf3eb] px-3 py-2" key={item}>{item}</span>
              ))}
            </div>
          </div>
          <div className="relative min-h-[360px] bg-[#eee7df] lg:min-h-[590px]">
            <Image
              alt={tr ? "Mor orkide ve palmiye yapraklı büyük aranjman" : "Large purple orchid and palm leaf arrangement"}
              className="object-cover"
              fill
              preload
              quality={90}
              sizes="(max-width: 1023px) 100vw, 52vw"
              src="/riva-catalog/hd/vbt1634.png"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
            <div className="absolute inset-x-5 bottom-5 rounded-2xl border border-white/55 bg-[#fffdfa]/90 p-5 backdrop-blur-md sm:inset-x-8 sm:bottom-8">
              <p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#7d211d]">
                {tr ? "Talebe göre şekillenen kapsam" : "Scope shaped around your request"}
              </p>
              <p className="mt-2 font-noto-serif text-xl text-[#352c28] sm:text-2xl">
                {tr ? "Ürün, adet ve teslimat ayrıntılarını birlikte planlayalım." : "Let's plan product, quantity and delivery details together."}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="wholesale-categories" className="mx-auto max-w-[1240px] px-5 py-14 lg:px-8 lg:py-20">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[.22em] text-[#a52d26]">
            {tr ? "Toptan Çiçek Kategorileri" : "Wholesale Flower Categories"}
          </p>
          <h2 className="mt-3 font-noto-serif text-4xl font-semibold text-[#352c28] sm:text-5xl" id="wholesale-categories">
            {tr ? "İhtiyacınıza göre şekillenen seçkiler" : "Selections shaped around your needs"}
          </h2>
          <p className="mt-4 text-sm leading-7 text-[#6e6761]">
            {tr
              ? "Bu kartlar hazır stok veya fiyat ifade etmez; teklif kapsamını belirlemeye yardımcı olan ihtiyaç gruplarıdır."
              : "These cards do not represent live stock or pricing; they are need groups that help define the quote scope."}
          </p>
        </div>
        <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {categoryCards.map((category) => (
            <article className="group overflow-hidden rounded-[1.6rem] border border-[#e8dfd5] bg-white shadow-[0_16px_40px_-30px_rgba(70,50,40,.3)]" key={category.title.tr}>
              <div className="relative aspect-[4/3] overflow-hidden bg-[#eee7df]">
                <Image alt={category.title[locale]} className="object-cover transition duration-500 group-hover:scale-[1.04]" fill quality={90} sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 25vw" src={category.image} />
              </div>
              <div className="p-5">
                <h3 className="font-noto-serif text-2xl font-semibold text-[#7d211d]">{category.title[locale]}</h3>
                <p className="mt-3 text-sm leading-6 text-[#6e6761]">{category.description[locale]}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <WholesaleCatalogSection catalog={catalog} filters={filters} locale={locale} />

      <section className="bg-[#315944] py-16 text-white lg:py-20">
        <div className="mx-auto max-w-[1240px] px-5 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-[.8fr_1.2fr] lg:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.22em] text-[#cfe3d7]">
                {tr ? "İşletmeler İçin" : "For Businesses"}
              </p>
              <h2 className="mt-3 font-noto-serif text-4xl font-semibold sm:text-5xl">
                {tr ? "Planlı ve anlaşılır bir teklif süreci" : "A planned, clear quote process"}
              </h2>
            </div>
            <p className="max-w-2xl text-sm leading-7 text-[#dbe7df] lg:justify-self-end">
              {tr
                ? "Her talep ürün uygunluğu, teslimat bölgesi ve istenen tarih dikkate alınarak ayrıca değerlendirilir."
                : "Each request is reviewed separately based on product availability, delivery area and requested date."}
            </p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {benefitCards.map(({ icon: Icon, title, description }) => (
              <article className="rounded-[1.5rem] border border-white/15 bg-white/8 p-5 backdrop-blur-sm" key={title.tr}>
                <span className="grid size-11 place-items-center rounded-full bg-[#f3e5dc] text-[#8b1e19]">
                  <Icon className="size-5" />
                </span>
                <h3 className="mt-5 font-noto-serif text-xl font-semibold">{title[locale]}</h3>
                <p className="mt-3 text-sm leading-6 text-[#dbe7df]">{description[locale]}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1240px] gap-10 px-5 py-16 lg:grid-cols-[.78fr_1.22fr] lg:px-8 lg:py-24" id="teklif">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="text-xs font-bold uppercase tracking-[.22em] text-[#a52d26]">
            {tr ? "Toptan Sipariş ve Teklif" : "Wholesale Order and Quote"}
          </p>
          <h2 className="mt-3 font-noto-serif text-4xl font-semibold text-[#352c28] sm:text-5xl">
            {tr ? "Talebinizi birlikte netleştirelim." : "Let's clarify your request together."}
          </h2>
          <p className="mt-5 text-sm leading-7 text-[#6e6761]">
            {tr
              ? "Formdaki bilgiler fiyat veya stok garantisi oluşturmaz. Talebiniz değerlendirildikten sonra kapsam ve uygunluk ayrıca paylaşılır."
              : "The form does not guarantee price or stock. Scope and availability are shared after the request is reviewed."}
          </p>
          <ol className="mt-8 space-y-4">
            {[
              tr ? "İhtiyaç ve iletişim bilgilerinizi paylaşın." : "Share your needs and contact details.",
              tr ? "Ürün, adet, tarih ve bölge ayrıntıları değerlendirilsin." : "Product, quantity, date and area details are reviewed.",
              tr ? "Uygun kapsam ve teklif sizinle paylaşılsın." : "The suitable scope and quote are shared with you.",
            ].map((step, index) => (
              <li className="flex gap-4 rounded-2xl border border-[#e5d9d1] bg-white p-4 text-sm leading-6 text-[#59413e]" key={step}>
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#aa2e28] font-bold text-white">{index + 1}</span>
                {step}
              </li>
            ))}
          </ol>
        </div>
        <div className="space-y-5">
          <WholesaleQuoteList locale={locale} />
          <WholesaleFormView locale={locale} />
        </div>
      </section>
      </div>
    </WholesaleQuoteProvider>
  );
}
