"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Flower2,
  HeartHandshake,
  Leaf,
  MessageCircle,
  Pause,
  Play,
} from "lucide-react";
import { motion, type PanInfo } from "framer-motion";
import { useEffect, useState, useSyncExternalStore } from "react";

import { notoSerif as serif } from "@/lib/fonts";
import type { Locale } from "@/lib/locale";
import { displayPrice, referencePrice } from "@/lib/flower-prices";
import type { HeroSlide } from "@/lib/types";

const whatsappBase = "https://wa.me/905316442880";
const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function subscribeToReducedMotion(onStoreChange: () => void) {
  const mediaQuery = window.matchMedia(reducedMotionQuery);
  mediaQuery.addEventListener("change", onStoreChange);
  return () => mediaQuery.removeEventListener("change", onStoreChange);
}

function getReducedMotionSnapshot() {
  return window.matchMedia(reducedMotionQuery).matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

type LocalizedText = Record<Locale, string>;

type HeroCta = {
  href: string;
  label: LocalizedText;
  external?: boolean;
  tone?: "brand" | "neutral" | "whatsapp";
};

export type HomeHeroSlide = Pick<
  HeroSlide,
  "id" | "imageUrl" | "isActive" | "sortOrder"
> & {
  title: LocalizedText;
  titleEmphasis: LocalizedText;
  description: LocalizedText;
  eyebrow: LocalizedText;
  imageAlt: LocalizedText;
  primaryCta: HeroCta;
  secondaryCta?: HeroCta;
  features: [LocalizedText, LocalizedText, LocalizedText];
  visualLabel: LocalizedText;
  featuredProduct?: {
    badge: LocalizedText;
    imageAlt: LocalizedText;
    imageUrl: string;
    name: LocalizedText;
    action: LocalizedText;
    url: string;
  };
};

export const homeHeroSlides = [
  {
    id: "home-hero-retail",
    title: {
      tr: "Sevginizi taze çiçeklerle anlatın.",
      en: "Say it with fresh flowers.",
    },
    titleEmphasis: { tr: "taze çiçeklerle", en: "fresh flowers" },
    description: {
      tr: "Antalya'ya aynı gün teslimat. Kepez atölyemizde taze kesim çiçeklerle siparişinize özel hazırlanır.",
      en: "Same-day delivery across Antalya. Each order is arranged with fresh-cut flowers in our Kepez atelier.",
    },
    eyebrow: { tr: "Kepez Floral Atelier", en: "Kepez Floral Atelier" },
    imageUrl: "/stitch-pages/store-07.jpg",
    imageAlt: {
      tr: "Riva Çiçekçilik imza gül buketi",
      en: "Riva Flower Atelier signature rose bouquet",
    },
    primaryCta: {
      href: `${whatsappBase}?text=Merhaba%20Riva%20Çiçekçilik,%20sipariş%20vermek%20istiyorum.`,
      label: { tr: "WhatsApp ile Hızlı Sipariş", en: "Quick Order on WhatsApp" },
      external: true,
      tone: "whatsapp",
    },
    secondaryCta: {
      href: "#koleksiyon",
      label: { tr: "Çiçekleri Keşfet", en: "Explore Flowers" },
      tone: "neutral",
    },
    features: [
      { tr: "Taze Kesim", en: "Fresh Cut" },
      { tr: "Aynı Gün", en: "Same Day" },
      { tr: "Zarif Not", en: "Gift Note" },
    ],
    visualLabel: { tr: "Günün Buketi", en: "Bouquet of the Day" },
    featuredProduct: {
      badge: { tr: "Gül Buketi", en: "Roses" },
      imageAlt: {
        tr: "9 Kırmızı Gül Buketi",
        en: "Nine Red Roses",
      },
      imageUrl: "/riva-catalog/hd/at6295.png",
      name: { tr: "9 Kırmızı Gül", en: "Nine Red Roses" },
      action: {
        tr: displayPrice(referencePrice("at6295"), "tr"),
        en: displayPrice(referencePrice("at6295"), "en"),
      },
      url: "/urun/9-kirmizi-gul-buketi",
    },
    isActive: true,
    sortOrder: 1,
  },
  {
    id: "home-hero-wholesale",
    title: {
      tr: "Toptan çiçek ihtiyaçlarınıza özel çözümler.",
      en: "Tailored solutions for wholesale flower needs.",
    },
    titleEmphasis: { tr: "toptan çiçek", en: "wholesale flower" },
    description: {
      tr: "İşletmeler, düzenli alımlar ve yüksek adetli talepler için ihtiyaca göre ürün ve teslimat planı oluşturuyoruz.",
      en: "We create tailored product and delivery plans for businesses, recurring orders and higher-volume requests.",
    },
    eyebrow: { tr: "Toptan Çiçek", en: "Wholesale Flowers" },
    imageUrl: "/stitch-pages/corporate-07.jpg",
    imageAlt: {
      tr: "Kurumsal mekan için büyük çiçek aranjmanı",
      en: "Large floral arrangement for a corporate venue",
    },
    primaryCta: {
      href: "/toptan",
      label: { tr: "Toptan Talep Oluştur", en: "Request Wholesale Details" },
      tone: "brand",
    },
    secondaryCta: {
      href: "/iletisim",
      label: { tr: "Bize Ulaşın", en: "Contact Us" },
      tone: "neutral",
    },
    features: [
      { tr: "Adet Planı", en: "Quantity Plan" },
      { tr: "Teslimat Akışı", en: "Delivery Flow" },
      { tr: "İhtiyaca Özel", en: "Tailored" },
    ],
    visualLabel: { tr: "Kurumsal ve düzenli alımlar", en: "Corporate and recurring orders" },
    isActive: true,
    sortOrder: 2,
  },
  {
    id: "home-hero-campaigns",
    title: {
      tr: "Dönemsel seçkileri keşfedin.",
      en: "Discover seasonal edits.",
    },
    titleEmphasis: { tr: "seçkileri", en: "seasonal edits" },
    description: {
      tr: "Yeni ürünleri ve dönemsel vitrin içeriklerini mağazamızdan inceleyin.",
      en: "Browse new products and seasonal storefront content in our shop.",
    },
    eyebrow: { tr: "Kampanyalar", en: "Campaigns" },
    imageUrl: "/stitch-pages/store-05.jpg",
    imageAlt: {
      tr: "Kadife kutuda kırmızı gül aranjmanı",
      en: "Red rose arrangement in a velvet box",
    },
    primaryCta: {
      href: "/magaza",
      label: { tr: "Mağazayı Keşfet", en: "Explore the Shop" },
      tone: "brand",
    },
    features: [
      { tr: "Yeni Seçkiler", en: "New Edits" },
      { tr: "Mevsimsel", en: "Seasonal" },
      { tr: "Şeffaf Bilgi", en: "Clear Details" },
    ],
    visualLabel: { tr: "Vitrinden seçilenler", en: "Selected from the storefront" },
    isActive: true,
    sortOrder: 3,
  },
  {
    id: "home-hero-events",
    title: {
      tr: "Organizasyonlara doğal ve zarif bir imza.",
      en: "A natural, elegant signature for events.",
    },
    titleEmphasis: { tr: "doğal ve zarif", en: "natural, elegant" },
    description: {
      tr: "Düğün, nişan, açılış ve kurumsal etkinlikler için mekanın ruhuna uyum sağlayan çiçek tasarımları planlıyoruz.",
      en: "We plan floral designs tailored to the atmosphere of weddings, engagements, openings and corporate events.",
    },
    eyebrow: { tr: "Organizasyon ve Etkinlikler", en: "Organizations and Events" },
    imageUrl: "/stitch-pages/corporate-02.jpg",
    imageAlt: {
      tr: "Antalya sahilinde çiçeklerle hazırlanmış düğün alanı",
      en: "Wedding venue decorated with flowers on the Antalya coast",
    },
    primaryCta: {
      href: "/toptan",
      label: { tr: "Projenizi Anlatın", en: "Tell Us About Your Event" },
      tone: "brand",
    },
    secondaryCta: {
      href: "/iletisim",
      label: { tr: "İletişime Geçin", en: "Get in Touch" },
      tone: "neutral",
    },
    features: [
      { tr: "Düğün", en: "Weddings" },
      { tr: "Davet", en: "Celebrations" },
      { tr: "Kurumsal", en: "Corporate" },
    ],
    visualLabel: { tr: "Mekana özel çiçek tasarımı", en: "Venue-specific floral design" },
    isActive: true,
    sortOrder: 4,
  },
] satisfies HomeHeroSlide[];

const featureIcons = [Leaf, Clock3, HeartHandshake] as const;

type HomeHeroSliderProps = {
  autoPlayMs?: number;
  locale: Locale;
  slides?: HomeHeroSlide[];
};

export function HomeHeroSlider({
  autoPlayMs = 5_000,
  locale,
  slides = homeHeroSlides,
}: HomeHeroSliderProps) {
  const visibleSlides = slides
    .filter((slide) => slide.isActive)
    .toSorted((left, right) => left.sortOrder - right.sortOrder);
  const reduceMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocusWithin, setIsFocusWithin] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isUserPaused, setIsUserPaused] = useState(false);
  const autoPlayPaused =
    reduceMotion || isHovered || isFocusWithin || isDragging || isUserPaused;

  useEffect(() => {
    if (autoPlayPaused || visibleSlides.length < 2) return;

    const timeout = window.setTimeout(() => {
      setActiveIndex((current) => (current + 1) % visibleSlides.length);
    }, Math.max(1_000, autoPlayMs));

    return () => window.clearTimeout(timeout);
  }, [activeIndex, autoPlayMs, autoPlayPaused, visibleSlides.length]);

  if (visibleSlides.length === 0) return null;

  function showSlide(index: number) {
    setActiveIndex((index + visibleSlides.length) % visibleSlides.length);
  }

  function handleDragEnd(_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) {
    setIsDragging(false);
    const shouldChange = Math.abs(info.offset.x) > 60 || Math.abs(info.velocity.x) > 500;
    if (!shouldChange) return;
    showSlide(activeIndex + (info.offset.x < 0 ? 1 : -1));
  }

  return (
    <section className="mx-auto max-w-[1240px] px-4 pb-10 pt-6 md:px-8 md:pb-16 md:pt-12">
      <div
        aria-label={locale === "tr" ? "Ana sayfa vitrin sliderı" : "Homepage featured carousel"}
        aria-roledescription="carousel"
        className="relative grid overflow-hidden rounded-2xl border border-[#e8dfd5] bg-white pb-16 shadow-[0_18px_60px_-34px_rgba(70,50,40,0.24)] lg:pb-0"
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setIsFocusWithin(false);
        }}
        onFocusCapture={() => setIsFocusWithin(true)}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        role="region"
      >
        <div aria-live={autoPlayPaused ? "polite" : "off"} className="grid">
          {visibleSlides.map((slide, index) => {
            const active = index === activeIndex;
            return (
              <motion.div
                animate={{ opacity: active ? 1 : 0, scale: active ? 1 : 1.008 }}
                aria-hidden={!active}
                aria-label={`${index + 1} / ${visibleSlides.length}: ${slide.title[locale]}`}
                aria-roledescription="slide"
                className="col-start-1 row-start-1 grid min-h-full lg:h-[560px] lg:grid-cols-[1.05fr_.95fr]"
                drag={active && !reduceMotion ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.08}
                inert={!active}
                key={slide.id}
                onDragEnd={handleDragEnd}
                onDragStart={() => setIsDragging(true)}
                role="group"
                style={{
                  pointerEvents: active ? "auto" : "none",
                  visibility: active ? "visible" : "hidden",
                  zIndex: active ? 1 : 0,
                }}
                transition={{ duration: reduceMotion ? 0 : 0.6, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="relative z-10 flex flex-col justify-center p-5 sm:p-8 lg:p-14">
                  <span className="mb-4 inline-flex w-fit items-center gap-1.5 rounded-full border border-[#d4dfd5] bg-[#e2eae3] px-3 py-1.5 text-[11px] font-semibold text-[#2d4233]">
                    <Leaf className="size-3.5" /> {slide.eyebrow[locale]}
                  </span>
                  <h1 className={`${serif.className} max-w-2xl text-[36px] font-semibold leading-[1.08] tracking-[-0.025em] text-[#881414] sm:text-5xl lg:text-[58px]`}>
                    {renderEmphasizedTitle(slide.title[locale], slide.titleEmphasis[locale])}
                  </h1>
                  <p className="mt-4 max-w-xl text-[14px] leading-6 text-[#6e6259] sm:text-base sm:leading-7">
                    {slide.description[locale]}
                  </p>
                  <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                    <HeroLink cta={slide.primaryCta} locale={locale} />
                    {slide.secondaryCta ? <HeroLink cta={slide.secondaryCta} locale={locale} /> : null}
                  </div>
                  <div className="mt-7 grid grid-cols-3 border-t border-[#e8dfd5] pt-5 text-center text-[10px] font-semibold text-[#2d4233] sm:text-xs">
                    {slide.features.map((feature, featureIndex) => {
                      const Icon = featureIcons[featureIndex];
                      return (
                        <span
                          className={`flex flex-col items-center gap-1.5 ${featureIndex === 1 ? "border-x border-[#e8dfd5]" : ""}`}
                          key={feature.tr}
                        >
                          <Icon className="size-4" />
                          {feature[locale]}
                        </span>
                      );
                    })}
                  </div>
                </div>

                <div className="relative hidden min-h-[560px] bg-[#f5efeb] lg:block">
                  <Image
                    alt={slide.imageAlt[locale]}
                    className="object-cover"
                    fill
                    loading="eager"
                    preload={index === 0}
                    sizes="(min-width: 1024px) 45vw, 100vw"
                    src={slide.imageUrl}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
                  {slide.featuredProduct ? (
                    <FeaturedProductCard locale={locale} product={slide.featuredProduct} />
                  ) : (
                    <div className="absolute inset-x-6 bottom-6 rounded-xl border border-white/60 bg-[#fcf9f4]/90 p-4 shadow-xl backdrop-blur-md">
                      <p className="text-[10px] font-bold uppercase tracking-[.14em] text-[#6e6259]">
                        {slide.eyebrow[locale]}
                      </p>
                      <p className={`${serif.className} mt-2 text-xl text-[#881414]`}>
                        {slide.visualLabel[locale]}
                      </p>
                    </div>
                  )}
                </div>

                <MobileVisualCard locale={locale} slide={slide} />
              </motion.div>
            );
          })}
        </div>

        <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#e8dfd5] bg-[#fcf9f4]/94 px-2 py-1.5 shadow-lg backdrop-blur-md lg:bottom-auto lg:left-auto lg:right-5 lg:top-5 lg:translate-x-0">
          <button
            aria-label={locale === "tr" ? "Önceki slide" : "Previous slide"}
            className="grid size-9 place-items-center rounded-full text-[#881414] transition hover:bg-[#f5efeb] focus-visible:bg-[#f5efeb]"
            onClick={() => showSlide(activeIndex - 1)}
            type="button"
          >
            <ChevronLeft className="size-4" />
          </button>
          <div className="flex items-center gap-1" role="tablist">
            {visibleSlides.map((slide, index) => (
              <button
                aria-label={`${locale === "tr" ? "Slide" : "Slide"} ${index + 1}: ${slide.title[locale]}`}
                aria-selected={index === activeIndex}
                className={`h-2 rounded-full transition-[width,background-color] duration-300 ${index === activeIndex ? "w-6 bg-[#881414]" : "w-2 bg-[#d9c7bd] hover:bg-[#aa2e28]"}`}
                key={slide.id}
                onClick={() => showSlide(index)}
                role="tab"
                type="button"
              />
            ))}
          </div>
          <button
            aria-label={locale === "tr" ? "Sonraki slide" : "Next slide"}
            className="grid size-9 place-items-center rounded-full text-[#881414] transition hover:bg-[#f5efeb] focus-visible:bg-[#f5efeb]"
            onClick={() => showSlide(activeIndex + 1)}
            type="button"
          >
            <ChevronRight className="size-4" />
          </button>
          <span aria-hidden className="h-5 w-px bg-[#e8dfd5]" />
          <button
            aria-label={
              isUserPaused
                ? locale === "tr" ? "Otomatik geçişi başlat" : "Start automatic rotation"
                : locale === "tr" ? "Otomatik geçişi duraklat" : "Pause automatic rotation"
            }
            aria-pressed={isUserPaused}
            className="grid size-9 place-items-center rounded-full text-[#881414] transition hover:bg-[#f5efeb] focus-visible:bg-[#f5efeb]"
            onClick={() => setIsUserPaused((paused) => !paused)}
            type="button"
          >
            {isUserPaused ? <Play className="size-4" /> : <Pause className="size-4" />}
          </button>
        </div>
      </div>
    </section>
  );
}

function HeroLink({ cta, locale }: { cta: HeroCta; locale: Locale }) {
  const className =
    cta.tone === "whatsapp"
      ? "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#25d366] px-6 text-[13px] font-bold text-white shadow-[0_6px_20px_rgba(37,211,102,.25)] transition hover:-translate-y-0.5 hover:bg-[#20bd5a]"
      : cta.tone === "neutral"
        ? "inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#e8dfd5] bg-[#f5efeb] px-6 text-[13px] font-semibold text-[#221a1a] transition hover:bg-white"
        : "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#881414] px-6 text-[13px] font-bold text-white shadow-[0_6px_20px_rgba(136,20,20,.2)] transition hover:-translate-y-0.5 hover:bg-[#aa2e28]";
  const icon = cta.tone === "whatsapp" ? <MessageCircle className="size-[18px]" /> : cta.tone === "neutral" ? <Flower2 className="size-[18px] text-[#8b1e19]" /> : <ArrowRight className="size-[18px]" />;

  if (cta.external) {
    return <a className={className} href={cta.href} rel="noreferrer" target="_blank">{icon}{cta.label[locale]}</a>;
  }

  return <Link className={className} href={cta.href}>{icon}{cta.label[locale]}</Link>;
}

function FeaturedProductCard({
  locale,
  product,
}: {
  locale: Locale;
  product: NonNullable<HomeHeroSlide["featuredProduct"]>;
}) {
  return (
    <div className="absolute inset-x-6 bottom-6 flex items-center gap-4 rounded-xl border border-white/60 bg-[#fcf9f4]/90 p-4 shadow-xl backdrop-blur-md">
      <Image alt={product.imageAlt[locale]} className="size-20 rounded-lg object-cover" height={80} quality={90} unoptimized={product.imageUrl.startsWith("/api/")} src={product.imageUrl} width={80} />
      <div className="min-w-0 flex-1">
        <span className="rounded bg-[#c81827] px-2 py-1 text-[10px] font-bold text-white">{product.badge[locale]}</span>
        <p className={`${serif.className} mt-2 text-xl text-[#881414]`}>{locale === "tr" ? "Günün Buketi" : "Bouquet of the Day"}</p>
        <p className="font-bold text-[#8b1e19]">{product.action[locale]}</p>
      </div>
      <Link aria-label={locale === "tr" ? "Günün buketini incele" : "View bouquet of the day"} className="grid size-10 place-items-center rounded-full border border-[#e8dfd5] bg-white text-[#8b1e19]" href={product.url}>
        <ArrowRight className="size-4" />
      </Link>
    </div>
  );
}

function MobileVisualCard({ locale, slide }: { locale: Locale; slide: HomeHeroSlide }) {
  const product = slide.featuredProduct;
  return (
    <div className="mx-5 mb-5 flex items-center gap-3 rounded-xl border border-[#e8dfd5] bg-[#f5efeb] p-3 lg:hidden">
      <Image
        alt={product ? product.imageAlt[locale] : slide.imageAlt[locale]}
        className="size-16 rounded-lg object-cover"
        height={64}
        quality={90}
        unoptimized={product?.imageUrl.startsWith("/api/")}
        src={product?.imageUrl ?? slide.imageUrl}
        width={64}
      />
      <div className="min-w-0 flex-1">
        <p className="text-[10px] text-[#6e6259]">
          {product ? <span className="mr-1 rounded bg-[#c81827] px-1.5 py-0.5 font-bold text-white">{product.badge[locale]}</span> : null}
          {slide.visualLabel[locale]}
        </p>
        <p className={`${serif.className} mt-1 text-base text-[#881414]`}>{product ? product.name[locale] : slide.eyebrow[locale]}</p>
        {product ? <p className="text-sm font-bold text-[#8b1e19]">{product.action[locale]}</p> : null}
      </div>
      <ArrowRight aria-hidden className="size-4 text-[#8b1e19]" />
    </div>
  );
}

function renderEmphasizedTitle(title: string, emphasis: string) {
  const [before, after] = title.split(emphasis);
  if (after === undefined) return title;
  return <>{before}<em className="font-medium">{emphasis}</em>{after}</>;
}
