import type { Locale } from "@/lib/locale";
import type { HeroSlide } from "@/lib/types";
import { displayPrice } from "@/lib/flower-prices";
import { whatsappBase } from "@/lib/site-config";

type LocalizedText = Record<Locale, string>;

export type HeroCta = {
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
      tr: "Kepez atölyemizde taze kesim çiçeklerle siparişinize özel hazırlanır.",
      en: "Each order is arranged with fresh-cut flowers in our Kepez atelier.",
    },
    eyebrow: { tr: "Kepez Floral Atelier", en: "Kepez Floral Atelier" },
    imageUrl: "/riva-catalog/hd/vbt1404.png",
    imageAlt: {
      tr: "Kutuda lila gül, lilyum ve papatya aranjmanı",
      en: "Lilac rose, lily and daisy arrangement in a box",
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
      { tr: "Yerel Atölye", en: "Local Studio" },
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
        tr: displayPrice(0, "tr"),
        en: displayPrice(0, "en"),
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
    imageUrl: "/riva-catalog/hd/vbt1634.png",
    imageAlt: {
      tr: "Mekan için mor orkide ve palmiye yapraklı büyük aranjman",
      en: "Large purple orchid and palm leaf arrangement for a venue",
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
    imageUrl: "/riva-catalog/hd/at5841.png",
    imageAlt: {
      tr: "Siyah kutuda kırmızı gül aranjmanı",
      en: "Red rose arrangement in a black box",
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
    imageUrl: "/riva-catalog/hd/vbt1424.png",
    imageAlt: {
      tr: "Vazoda beyaz gül, lavanta ve okaliptüs aranjmanı",
      en: "White rose, lavender and eucalyptus arrangement in a vase",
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
