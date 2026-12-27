"use client";

import Image, { getImageProps } from "next/image";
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
import { useEffect, useRef, useState, useSyncExternalStore, type PointerEvent } from "react";

import { notoSerif as serif } from "@/lib/fonts";
import type { Locale } from "@/lib/locale";
import type { HomeHeroSlide, HeroCta } from "./hero-slides";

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

const featureIcons = [Leaf, Clock3, HeartHandshake] as const;

type HomeHeroSliderProps = {
  autoPlayMs?: number;
  locale: Locale;
  slides: HomeHeroSlide[];
};

export function HomeHeroSlider({
  autoPlayMs = 5_000,
  locale,
  slides,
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
  const gesture = useRef<{ id: number; x: number; y: number; time: number } | null>(null);
  const suppressClick = useRef(false);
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

  function startGesture(event: PointerEvent<HTMLDivElement>) {
    if (reduceMotion || !event.isPrimary || event.button !== 0) return;
    suppressClick.current = false;
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, time: event.timeStamp };
    setIsDragging(true);
  }

  function endGesture(event: PointerEvent<HTMLDivElement>, cancelled = false) {
    const start = gesture.current;
    if (!start || start.id !== event.pointerId) return;
    gesture.current = null;
    setIsDragging(false);
    if (cancelled) return;

    const horizontal = event.clientX - start.x;
    const vertical = event.clientY - start.y;
    if (Math.abs(horizontal) <= Math.abs(vertical)) return;
    const elapsed = Math.max(event.timeStamp - start.time, 1);
    if (Math.abs(horizontal) > 60 || (Math.abs(horizontal) > 12 && Math.abs(horizontal) / elapsed > 0.5)) {
      suppressClick.current = true;
      showSlide(activeIndex + (horizontal < 0 ? 1 : -1));
    }
  }

  return (
    <section className="mx-auto max-w-[1240px] px-4 pb-10 pt-6 md:px-8 md:pb-16 md:pt-12">
      <div
        aria-label={locale === "tr" ? "Ana sayfa vitrini" : "Homepage featured carousel"}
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
            const Title = index === 0 ? "h1" : "h2";
            return (
              <div
                data-current={active}
                aria-hidden={!active}
                aria-label={`${index + 1} / ${visibleSlides.length}: ${slide.title[locale]}`}
                aria-roledescription="slide"
                className="home-hero-slide col-start-1 row-start-1 grid min-h-full lg:h-[560px] lg:grid-cols-[1.05fr_.95fr]"
                inert={!active}
                key={slide.id}
                onPointerDown={active ? startGesture : undefined}
                onPointerUp={active ? endGesture : undefined}
                onPointerCancel={active ? event => endGesture(event, true) : undefined}
                onPointerLeave={active ? event => endGesture(event, true) : undefined}
                onDragStart={event => event.preventDefault()}
                onClickCapture={event => {
                  if (!suppressClick.current || event.detail === 0) return;
                  event.preventDefault();
                  event.stopPropagation();
                  suppressClick.current = false;
                }}
                role="group"
              >
                <div className="relative z-10 flex flex-col justify-center p-5 sm:p-8 lg:p-14">
                  <span className="mb-4 inline-flex w-fit items-center gap-1.5 rounded-full border border-[#d4dfd5] bg-[#e2eae3] px-3 py-1.5 text-[11px] font-semibold text-[#2d4233]">
                    <Leaf className="size-3.5" /> {slide.eyebrow[locale]}
                  </span>
                  <Title className={`${serif.className} max-w-2xl text-[36px] font-semibold leading-[1.08] tracking-[-0.025em] text-[#881414] sm:text-5xl lg:text-[58px]`}>
                    {renderEmphasizedTitle(slide.title[locale], slide.titleEmphasis[locale])}
                  </Title>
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
                  {active && <DesktopHeroImage src={slide.imageUrl} alt={slide.imageAlt[locale]} first={index === 0} />}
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

                {active && <MobileVisualCard locale={locale} slide={slide} />}
              </div>
            );
          })}
        </div>

        <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-0.5 rounded-full border border-[#e8dfd5] bg-[#fcf9f4]/94 px-2 py-1.5 shadow-lg backdrop-blur-md lg:bottom-auto lg:left-auto lg:right-5 lg:top-5 lg:translate-x-0">
          <button
            aria-label={locale === "tr" ? "Önceki slayt" : "Previous slide"}
            className="grid size-10 shrink-0 place-items-center rounded-full text-[#881414] transition hover:bg-[#f5efeb] focus-visible:bg-[#f5efeb]"
            onClick={() => showSlide(activeIndex - 1)}
            type="button"
          >
            <ChevronLeft className="size-4" />
          </button>
          <div className="flex items-center gap-1" role="group" aria-label={locale === "tr" ? "Slayt seçimi" : "Select slide"}>
            {visibleSlides.map((slide, index) => (
              <button
                aria-label={`${locale === "tr" ? "Slayt" : "Slide"} ${index + 1}: ${slide.title[locale]}`}
                aria-pressed={index === activeIndex}
                className="grid size-6 place-items-center rounded-full after:size-2 after:rounded-full after:bg-[#806761] aria-pressed:after:w-5 aria-pressed:after:bg-[#881414]"
                key={slide.id}
                onClick={() => showSlide(index)}
                type="button"
              />
            ))}
          </div>
          <button
            aria-label={locale === "tr" ? "Sonraki slayt" : "Next slide"}
            className="grid size-10 shrink-0 place-items-center rounded-full text-[#881414] transition hover:bg-[#f5efeb] focus-visible:bg-[#f5efeb]"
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
            className="grid size-10 shrink-0 place-items-center rounded-full text-[#881414] transition hover:bg-[#f5efeb] focus-visible:bg-[#f5efeb]"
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

function DesktopHeroImage({ src, alt, first }: { src: string; alt: string; first: boolean }) {
  const { props } = getImageProps({
    src,
    alt,
    fill: true,
    quality: 90,
    sizes: "(min-width: 1240px) 560px, 45vw",
    className: "object-cover",
    loading: first ? "eager" : "lazy",
    fetchPriority: first ? "high" : "auto",
  });
  return (
    <picture>
      <source media="(min-width: 1024px)" srcSet={props.srcSet} sizes={props.sizes} />
      {/* Next generates the responsive URLs. A data URI avoids downloading this hidden image on mobile. */}
      <img {...props} alt={alt} srcSet={undefined} sizes={undefined} src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" />
    </picture>
  );
}

function HeroLink({ cta, locale }: { cta: HeroCta; locale: Locale }) {
  const className =
    cta.tone === "whatsapp"
      ? "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#28573e] px-6 text-[13px] font-bold text-white shadow-[0_6px_20px_rgba(40,87,62,.25)] transition hover:-translate-y-0.5 hover:bg-[#173e2b]"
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
