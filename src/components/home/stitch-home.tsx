import { localizedLegalLinks, whatsappBase } from "@/lib/site-config";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  ChevronRight,
  Clock3,
  Flower2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  Sparkles,
  Store,
  Truck,
} from "lucide-react";

import { HomeAccountLink } from "./home-account-link";
import type { Product } from "@/lib/types";
import { available } from "@/lib/flower-stock";
import { displayPrice, salePrice } from "@/lib/flower-prices";
import { getProductsByCategory, getCategoriesByGroup, getLocalizedCategory } from "@/lib/data";
import { BotanicalProductCard } from "@/components/botanical/product-card";
import { FlowerImage } from "@/components/botanical/flower-image";
import { HomeHeroSlider } from "./hero-slider";
import { homeHeroSlides, type HomeHeroSlide } from "./hero-slides";
import { notoSerif as serif, plusJakartaSans as sans } from "@/lib/fonts";
import type { Locale } from "@/lib/locale";




function HomeHeader({ locale, delivery }: { locale: Locale; delivery:string }) {
  const tr = locale === "tr";
  return (
    <>
      <header className="sticky top-0 z-50 border-b border-[#e8dfd5] bg-[#fcf9f4]/95 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-[1240px] items-center justify-between gap-5 px-4 md:px-8">
          <Link className="flex min-w-0 items-center gap-2.5" href="/">
            <Flower2 className="size-6 shrink-0 text-[#881414]" strokeWidth={1.8} />
            <span className="min-w-0">
              <span className={`${serif.className} block truncate text-[21px] font-semibold leading-none text-[#881414]`}>Riva Çiçekçilik</span>
              <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[0.16em] text-[#6e6259]">Floral Atelier · Kepez</span>
            </span>
          </Link>
          <nav className="hidden items-center gap-7 text-[15px] font-bold text-[#59413e] xl:flex">
            <Link className="transition hover:text-[#881414]" href="/magaza">{tr ? "Mağaza" : "Shop"}</Link>
            <Link className="transition hover:text-[#881414]" href="/aranjmanlar">{tr ? "Aranjmanlar" : "Arrangements"}</Link>
            <Link className="rounded-full bg-[#315944] px-4 py-2 text-white transition hover:bg-[#254936]" href="/toptan">{tr ? "Toptan Çiçek" : "Wholesale Flowers"}</Link>
            <Link className="transition hover:text-[#881414]" href="/hakkimizda">{tr ? "Hakkımızda" : "About"}</Link>
            <Link className="transition hover:text-[#881414]" href="/iletisim">{tr ? "İletişim" : "Contact"}</Link>
          </nav>
          <div className="flex items-center gap-1.5">
            <Link aria-label={tr ? "Ara" : "Search"} className="grid size-10 place-items-center rounded-full text-[#59413e] transition hover:bg-[#f5efeb] hover:text-[#881414]" href="/arama"><Search className="size-[18px]" /></Link>
            <Link className="hidden rounded-full bg-[#315944] px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-[#254936] md:inline-flex xl:hidden" href="/toptan">{tr ? "Toptan Çiçek" : "Wholesale"}</Link>
            <HomeAccountLink locale={locale} />
          </div>
        </div>
      </header>
      <div className="border-b border-[#e8dfd5] bg-[#f5efeb] px-4 py-2 text-center text-[11px] font-semibold text-[#2d4233] md:text-xs">
        <span className="inline-flex items-center gap-2"><Truck className="size-3.5" /> {delivery}</span>
      </div>
    </>
  );
}

export function StitchHome({ locale, items, delivery, phone, address }: { locale: Locale; delivery:string; phone:string; address:string; items: Product[] }) {
  const shownPhotos = new Set<string>();
  const categories = getCategoriesByGroup("type").flatMap(category => {
    const list = getProductsByCategory(category.slug, items);
    const isNew = (product: Product) => !shownPhotos.has(product.images[0].imageUrl);
    const item = list.find(product => available(product) && isNew(product)) ?? list.find(available) ?? list[0];
    if (!item) return [];
    shownPhotos.add(item.images[0].imageUrl);
    return [{...category, imageUrl:item.images[0].imageUrl}];
  }).slice(0,6);
  const featuredProducts = items.filter(item => available(item) && item.isFeatured);
  const lead = featuredProducts[0] ?? items.find(available);
  const slides: HomeHeroSlide[] = homeHeroSlides.map((slide, index) => index ? slide : {
    ...slide,
    featuredProduct: lead ? {
      name: {tr:lead.name, en:lead.nameEn || lead.name},
      imageAlt: {tr:lead.name, en:lead.nameEn || lead.name},
      imageUrl: lead.images[0].imageUrl,
      badge: {tr:"Öne çıkan",en:"Featured"},
      action: {tr:displayPrice(salePrice(lead) ?? 0,"tr",lead.currency),en:displayPrice(salePrice(lead) ?? 0,"en",lead.currency)},
      url: "/urun/" + lead.slug,
    } : undefined,
  });
  const tr = locale === "tr";


  return (
    <div className={`${sans.className} min-h-screen bg-[#fcf9f4] pb-28 text-[#221a1a] md:pb-0`}>
      <HomeHeader delivery={delivery} locale={locale} />

      <HomeHeroSlider slides={slides} locale={locale} />

      <section aria-labelledby="category-title" className="mx-auto max-w-[1240px] px-4 pb-10 md:px-8 md:pb-16">
        <div className="mb-4 flex items-end justify-between gap-4"><div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#6e6259]">{tr ? "Kategoriler" : "Categories"}</p><h2 className={`${serif.className} mt-1 text-2xl text-[#881414] md:text-3xl`} id="category-title">{tr ? "Her ana özel çiçekler" : "Flowers for every moment"}</h2></div><Link className="inline-flex items-center gap-1 text-xs font-semibold text-[#881414]" href="/magaza">{tr ? "Tümünü Gör" : "View All"} <ChevronRight className="size-3.5" /></Link></div>
        <div className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-6 md:px-0 [&::-webkit-scrollbar]:hidden">
          {categories.map((category) => (
            <Link className="group flex w-[84px] shrink-0 snap-start flex-col items-center text-center md:w-auto" href={`/kategori/${category.slug}`} key={category.slug}>
              <span className="relative block aspect-square w-full overflow-hidden rounded-full bg-[#f4eee8] transition group-hover:ring-2 group-hover:ring-[#aa2e28]"><span className="relative block size-full overflow-hidden rounded-full"><FlowerImage alt={getLocalizedCategory(category, locale).name} sizes="(max-width:767px) 88px, 192px" src={category.imageUrl!} /></span></span>
              <span className="mt-2 text-[10px] font-semibold leading-4 text-[#59413e] sm:text-xs">{getLocalizedCategory(category, locale).name}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-y border-[#e8dfd5] bg-[#fff8f7] py-10 md:py-20" id="koleksiyon">
        <div className="mx-auto max-w-[1240px] px-4 md:px-8">
          <div className="mb-6 flex items-end justify-between gap-4 md:mb-10"><div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#8b1e19]">{tr ? "Öne Çıkan Ürünler" : "Featured Products"}</p><h2 className={`${serif.className} mt-1 text-[28px] leading-tight text-[#881414] md:text-4xl`}>{tr ? "Atölyeden seçkiler" : "Atelier picks"}</h2></div><span className="text-[10px] font-medium text-[#6e6259] md:text-xs">{featuredProducts.length} {tr ? "tasarım" : "designs"}</span></div>
          <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">{featuredProducts.map(product => <BotanicalProductCard key={product.id} locale={locale} product={product} />)}</div>
          <div className="mt-7 text-center"><Link className="inline-flex items-center gap-2 border-b border-[#8b1e19] pb-1 text-xs font-semibold text-[#8b1e19]" href="/magaza">{tr ? "Tüm Çiçek ve Aranjmanları İncele" : "Explore All Flowers & Arrangements"} <ArrowRight className="size-3.5" /></Link></div>
        </div>
      </section>

      <section className="border-b border-[#e8dfd5] bg-[#f5efeb] py-12 md:py-20">
        <div className="mx-auto grid max-w-[1040px] items-center gap-8 px-4 text-center md:grid-cols-[.9fr_1.1fr] md:px-8 md:text-left">
          <div className="relative hidden h-[360px] overflow-hidden rounded-[6rem_6rem_1rem_1rem] md:block"><Image alt={tr ? "Yeşil vazoda beyaz papatyalar" : "White daisies in a green vase"} className="object-cover object-top" fill quality={90} sizes="(max-width:767px) 100vw, (max-width:1240px) 45vw, 560px" src="/riva-catalog/hd/vbt1788.png" /></div>
          <div><Sparkles className="mx-auto size-6 text-[#8b1e19] md:mx-0" /><p className="mt-3 text-[10px] font-bold uppercase tracking-[.18em] text-[#6e6259]">{tr ? "Felsefemiz" : "Our Philosophy"}</p><h2 className={`${serif.className} mt-2 text-[28px] leading-tight text-[#881414] md:text-4xl`}>{tr ? <>Doğadan ilham alarak,<br />zarafet için tasarlandı.</> : <>Inspired by nature,<br/>designed for grace.</>}</h2><p className="mx-auto mt-4 max-w-xl text-[13px] leading-6 text-[#6e6259] md:mx-0 md:text-[15px] md:leading-7">{tr ? "Riva Çiçekçilik, yüksek tasarım anlayışını sürdürülebilir dokunuşlarla her aranjmanda bir araya getirir. Kepez atölyemizde her çiçek bilinçli ve özenli bir seçimdir." : "Riva brings elevated floral design and thoughtful, sustainable details together. Every stem in our Kepez atelier is a deliberate choice."}</p><Link className="mt-5 inline-flex items-center gap-1.5 border-b border-[#8b1e19] pb-1 text-xs font-semibold text-[#8b1e19]" href="/hakkimizda">Kepez Floral Atelier · Antalya <ArrowRight className="size-3.5" /></Link></div>
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-4 py-10 md:px-8 md:py-20" id="iletisim">
        <div className="grid gap-6 rounded-2xl border border-[#e8dfd5] bg-white p-5 shadow-[0_12px_40px_-28px_rgba(70,50,40,.28)] md:grid-cols-[.8fr_1.2fr] md:p-8">
          <div className="flex flex-col justify-center"><Store className="size-6 text-[#8b1e19]" /><h2 className={`${serif.className} mt-3 text-2xl text-[#881414] md:text-3xl`}>Riva Çiçekçilik Atelier</h2><p className="mt-1 text-xs text-[#6e6259]">Kepez, Antalya · {tr ? "Destek & Sipariş" : "Support & Orders"}</p><p className="mt-5 text-sm leading-6 text-[#59413e]">{tr ? "Sorularınız ve özel tasarım talepleriniz için doğrudan atölyemize ulaşın." : "Contact our atelier directly for questions and bespoke floral requests."}</p></div>
          <div className="grid gap-3 sm:grid-cols-2">
            {phone && <a className="flex items-center gap-3 rounded-xl border border-[#e8dfd5] bg-[#fcf9f4] p-4 transition hover:border-[#aa2e28]" href={"tel:"+phone.replace(/[^+\d]/g,"")}><span className="grid size-10 place-items-center rounded-full bg-[#fff0f0] text-[#8b1e19]"><Phone className="size-4" /></span><span><small className="block text-[9px] font-bold uppercase tracking-wider text-[#6e6259]">{tr ? "Hemen Arayın" : "Call us"}</small><strong className="mt-1 block text-xs">{phone}</strong></span></a>}
            <a className="flex items-center gap-3 rounded-xl border border-[#bde7ca] bg-[#e9fbef] p-4 transition hover:border-[#28573e]" href={`${whatsappBase}?text=Merhaba%20Riva%20Çiçekçilik`} rel="noreferrer" target="_blank"><span className="grid size-10 place-items-center rounded-full bg-[#28573e] text-white"><MessageCircle className="size-4" /></span><span><small className="block text-[9px] font-bold uppercase tracking-wider text-[#39744a]">{tr ? "WhatsApp Çiçek Hattı" : "WhatsApp Flower Line"}</small><strong className="mt-1 block text-xs">{tr ? "Mesaj gönderin" : "Send a message"}</strong></span></a>
            <div className="rounded-xl border border-[#e8dfd5] bg-[#fcf9f4] p-4 sm:col-span-2"><p className="flex items-start gap-2 text-xs text-[#59413e]"><MapPin className="mt-0.5 size-4 shrink-0 text-[#8b1e19]" />{address || (tr ? "Adres için bize ulaşın" : "Contact us for the address")}</p><p className="mt-3 flex items-center gap-2 text-xs text-[#59413e]"><Clock3 className="size-4 shrink-0 text-[#8b1e19]" />{tr ? "Destek saatleri: Her gün" : "Support hours: Daily"} 08:00 – 20:00</p></div>
            <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[10px] text-[#6e6259] sm:col-span-2"><span>{tr ? "Siparişiniz mi var?" : "Already ordered?"}</span><Link className="font-semibold text-[#221a1a]" href="/siparis-takip">{tr ? "Sipariş durumunu sorgula" : "Check your order status"}</Link></div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-4 pb-10 md:px-8 md:pb-20"><div className="rounded-2xl bg-[#971515] p-6 text-white md:flex md:items-center md:justify-between md:gap-10 md:p-10"><div><Mail className="size-5" /><h2 className={`${serif.className} mt-3 text-2xl md:text-3xl`}>{tr ? "Mevsimin çiçekleri" : "Seasonal flowers"}</h2></div><Link className="mt-5 inline-flex rounded-full bg-white px-6 py-3 text-sm font-bold text-[#881414] md:mt-0" href="/magaza">{tr ? "Koleksiyonu keşfet" : "Explore the collection"}</Link></div></section>

      <footer className="border-t border-[#e8dfd5] px-4 py-8 text-center text-[#6e6259]"><div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs">{localizedLegalLinks[locale].map(link=><Link key={link.href} href={link.href}>{link.label}</Link>)}</div><p className="mt-4 text-[10px]">© {new Date().getFullYear()} Riva Çiçekçilik. {tr ? "Tüm hakları saklıdır." : "All rights reserved."}</p></footer>

      <nav aria-label={tr ? "Mobil hızlı menü" : "Mobile quick menu"} className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-5 border-t border-[#e8dfd5] bg-[#fcf9f4]/96 px-1 [&_a]:min-h-11 pb-[max(.4rem,env(safe-area-inset-bottom))] pt-2 shadow-[0_-10px_30px_-18px_rgba(70,50,40,.3)] backdrop-blur-xl md:hidden">
        <a className="flex flex-col items-center gap-1 text-[9px] font-semibold text-[#881414]" href="#koleksiyon"><Flower2 className="size-[18px]" />{tr ? "Koleksiyon" : "Collection"}</a><Link className="flex flex-col items-center gap-1 text-[9px] font-semibold text-[#315944]" href="/toptan"><Building2 className="size-[18px]" />{tr ? "Toptan" : "Wholesale"}</Link><Link className="flex flex-col items-center gap-1 text-[9px] text-[#59413e]" href="/arama"><Search className="size-[18px]" />{tr ? "Arama" : "Search"}</Link><a className="flex flex-col items-center gap-1 text-[9px] text-[#28573e]" href={`${whatsappBase}?text=Merhaba%20Riva%20Çiçekçilik`}><MessageCircle className="size-[18px]" />WhatsApp</a><a className="flex flex-col items-center gap-1 text-[9px] text-[#59413e]" href="#iletisim"><Store className="size-[18px]" />{tr ? "Atölye" : "Atelier"}</a>
      </nav>
    </div>
  );
}
