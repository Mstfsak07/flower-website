import type {
  Category,
  ContentPage,
  Coupon,
  DeliveryZone,
  HeroSlide,
  Order,
  Product,
  SiteSettings,
  VisualExperienceConfig,
  WholesaleInquiry,
} from "@/lib/types";
import {siteConfig} from "./site-config";
import flowers from "./flowers.json";
import { referencePrice } from "./flower-prices";
import type { Locale } from "@/lib/locale";
import { buildCategories, categoryTranslationsEn } from "@/lib/category-taxonomy";
import { antalyaDeliveryZoneIds, antalyaDeliveryZones } from "@/lib/delivery-regions";

export const siteSettings: SiteSettings = {
  storeName: "Riva Çiçekçilik",
  phone: siteConfig.phone,
  whatsapp: siteConfig.whatsapp,
  address: siteConfig.address,
  instagram: "https://instagram.com/rivacicekantalya",
  facebook: "https://facebook.com/rivacicekantalya",
  deliveryCutoffHour: 15,
  defaultDeliveryFee: 120,
  seoTitle: "Riva Çiçekçilik | Antalya Kepez Çiçek Atölyesi",
  seoDescription:
    "Buket, aranjman, saksı çiçeği ve etkinlik tasarımları için Riva Çiçekçilik ile iletişime geçin.",
};

export const heroSlides: HeroSlide[] = [
  {
    id: "hero-1",
    title: "Uygun fiyatli cicekler, yerel cicekciden dogrudan kapiniza",
    subtitle:
      "Tekli gul, buket, ozel gun tasarimlari ve toptan siparis secenekleriyle hizli teslimat.",
    imageUrl:
      "https://images.unsplash.com/photo-1526397751294-331021109fbd?auto=format&fit=crop&w=1200&q=80",
    ctaText: "Alisverise Basla",
    ctaUrl: "/kategori/buketler",
    isActive: true,
    sortOrder: 1,
  },
  {
    id: "hero-2",
    title: "Nisan, dugun ve mekan dekorasyonu icin toptan teklif al",
    subtitle:
      "Kafe, otel, ajans ve organizasyonlar icin hizli teklif, net teslimat ve esnek butce planlamasi.",
    imageUrl:
      "https://images.unsplash.com/photo-1468327768560-75b778cbb551?auto=format&fit=crop&w=1200&q=80",
    ctaText: "Toptan Teklif Al",
    ctaUrl: "/toptan",
    isActive: true,
    sortOrder: 2,
  },
];

export const visualExperienceConfigs: VisualExperienceConfig[] = [
  {
    id: "visual-1",
    key: "motionIntensity",
    value: "balanced",
    description: "Motion siddeti: calm, balanced, expressive",
  },
  {
    id: "visual-2",
    key: "enable3DHero",
    value: "false",
    description: "Faz 1'de gercek 3D kapali, hero 3D-ready kuruldu.",
  },
  {
    id: "visual-3",
    key: "enableParallax",
    value: "true",
    description: "Ana sayfada hafif katmanli hareket etkisi aktif.",
  },
  {
    id: "visual-4",
    key: "enableGlassmorphism",
    value: "true",
    description: "Cam kartlar ve yumusak blur paneller aktif.",
  },
  {
    id: "visual-5",
    key: "reducedEffectsOnMobile",
    value: "true",
    description: "Mobil ve reduced motion senaryolarinda efekt azalt.",
  },
  {
    id: "visual-6",
    key: "heroSceneVariant",
    value: "petal-orbit",
    description: "Faz 2'de gercek 3D eklendiginde kullanilacak hero varyanti.",
  },
  {
    id: "visual-7",
    key: "defaultThemeMode",
    value: "light-premium",
    description: "Varsayilan vitrinin ton karakteri.",
  },
];

export const categories: Category[] = buildCategories();

const categoryTranslations: Partial<Record<Category["slug"], { name: string; description: string }>> =
  categoryTranslationsEn;

export function getLocalizedCategory(category: Category, locale: Locale): Category {
  if (locale === "tr") {
    return category;
  }

  const translation = categoryTranslations[category.slug];
  if (!translation) {
    return category;
  }

  return {
    ...category,
    ...translation,
  };
}

const flowerBySlug = new Map(flowers.map(row => [row.slug, row]));

export function getLocalizedProduct(product: Product, locale: Locale): Product {
  const row = flowerBySlug.get(product.slug);
  if (locale === "tr" || (!row && !product.nameEn)) return product;
  return {
    ...product,
    name: product.nameEn || row?.en || product.name,
    shortDescription: categoryTranslationsEn[product.categoryId.slice(4)]?.name ?? product.shortDescription,
    description: "Confirm the price, flower availability and delivery time in Antalya with us on WhatsApp.",
    images: product.images.map(image => ({ ...image, altText: product.nameEn || row?.en || product.name })),
  };
}

// Reference prices require explicit approval before publication. Orders still require confirmation by the shop.
export const products: Product[] = flowers.map((row, index) => ({
  id: "riva-" + row.code,
  sku: "RV-" + row.code.toUpperCase(),
  nameEn: row.en,
  catalogTags: row.tags,
  slug: row.slug,
  name: row.name,
  shortDescription: categories.find(c => c.slug === row.tags[0])?.name ?? "",
  description: "Fiyatı, mevsime göre çiçek seçimini ve Antalya için teslimat saatini WhatsApp üzerinden birlikte netleştirelim.",
  categoryId: "cat-" + row.tags[0],
  basePrice: referencePrice(row.code),
  quoteOnly: true,
  costPrice: 0,
  isActive: true,
  isFeatured: index < 8,
  stockTracking: false,
  stockQuantity: 0,
  minPreparationHours: 0,
  deliveryZoneIds: [...antalyaDeliveryZoneIds],
  images: [{
    id: "img-" + row.code,
    imageUrl: `/riva-catalog/hd/${row.code}.${row.ext}`,
    altText: row.name,
    sortOrder: 1,
  }],
  variants: [],
  options: [],
}));

export const featuredProducts = products.filter((product) => product.isFeatured);

export const deliveryZones: DeliveryZone[] = [
  {
    id: "zone-1",
    name: "Merkez Bolge",
    city: "Istanbul",
    district: "Kadikoy",
    fee: 90,
    minDeliveryHours: 2,
    sameDayAvailable: true,
    cutoffHour: 16,
    isActive: true,
  },
  {
    id: "zone-2",
    name: "Anadolu Yakasi Genis Alan",
    city: "Istanbul",
    district: "Uskudar",
    fee: 120,
    minDeliveryHours: 3,
    sameDayAvailable: true,
    cutoffHour: 15,
    isActive: true,
  },
  {
    id: "zone-3",
    name: "Organizasyon Teslimati",
    city: "Istanbul",
    district: "Besiktas",
    fee: 180,
    minDeliveryHours: 6,
    sameDayAvailable: false,
    cutoffHour: 12,
    isActive: true,
  },
  // Antalya bolgeleri: ucretler src/lib/delivery-regions.ts icinde duzenlenir.
  ...antalyaDeliveryZones,
];

export const coupons: Coupon[] = [
  {
    id: "coupon-1",
    code: "HOSGELDIN10",
    type: "PERCENT",
    value: 10,
    minOrderAmount: 750,
    maxDiscountAmount: 200,
    usageLimit: 100,
    usedCount: 12,
    startsAt: "2026-01-01T00:00:00.000Z",
    endsAt: "2026-12-31T23:59:59.000Z",
    isActive: true,
  },
  {
    id: "coupon-2",
    code: "ETKINLIK250",
    type: "FIXED",
    value: 250,
    minOrderAmount: 2500,
    usageLimit: 50,
    usedCount: 4,
    startsAt: "2026-01-01T00:00:00.000Z",
    endsAt: "2026-12-31T23:59:59.000Z",
    isActive: true,
  },
];

export const seedOrders: Order[] = [
  {
    id: "order-cleimp-test-1",
    orderNumber: "CK-26042101",
    status: "PREPARING",
    paymentStatus: "PAID",
    paymentMethod: "CARD",
    subtotal: 480,
    discountTotal: 0,
    deliveryFee: 90,
    grandTotal: 570,
    customerName: "Cleimp Test",
    customerPhone: "05550000000",
    customerEmail: "cleimp.twich@gmail.com",
    recipientName: "Cleimp Test",
    recipientPhone: "05550000000",
    deliveryDate: "2026-04-22",
    deliverySlot: "12:00 - 15:00",
    cardMessage: "Test siparişidir.",
    note: "Admin ve hesap ekranı testi için eklendi.",
    addressSnapshotJson:
      '{"city":"İstanbul","district":"Kadıköy","neighborhood":"Merkez","addressLine":"Test Mah. Deneme Sok. No:1"}',
    items: [
      {
        id: "order-cleimp-test-1-item-1",
        productId: "p10",
        productName: "Pembe Gül Buketi",
        variantName: "Standart",
        quantity: 1,
        unitPrice: 480,
        totalPrice: 480,
      },
    ],
    createdAt: "2026-04-21T10:00:00.000Z",
    updatedAt: "2026-04-21T10:00:00.000Z",
  },
  {
    id: "order-1",
    orderNumber: "CK-24041101",
    status: "PREPARING",
    paymentStatus: "PAID",
    paymentMethod: "CARD",
    subtotal: 980,
    discountTotal: 98,
    deliveryFee: 90,
    grandTotal: 972,
    customerName: "Melis Koc",
    customerPhone: "05324567890",
    customerEmail: "melis@example.com",
    recipientName: "Sena Koc",
    recipientPhone: "05324567811",
    deliveryDate: "2026-04-18",
    deliverySlot: "12:00 - 15:00",
    cardMessage: "Iyi ki dogdun.",
    note: "Apartman girisinden ara.",
    addressSnapshotJson:
      '{"city":"Istanbul","district":"Kadikoy","neighborhood":"Suadiye","addressLine":"Bagdat Cd. No:45"}',
    couponCode: "HOSGELDIN10",
    items: [
      {
        id: "order-1-item-1",
        productId: "p3",
        productName: "Beyaz Zarafet Buketi",
        variantName: "Orta",
        quantity: 1,
        unitPrice: 980,
        totalPrice: 980,
      },
    ],
    createdAt: "2026-04-18T09:10:00.000Z",
    updatedAt: "2026-04-18T10:15:00.000Z",
  },
  {
    id: "order-2",
    orderNumber: "CK-24041072",
    status: "OUT_FOR_DELIVERY",
    paymentStatus: "PAID",
    paymentMethod: "BANK_TRANSFER",
    subtotal: 1590,
    discountTotal: 0,
    deliveryFee: 120,
    grandTotal: 1710,
    customerName: "Ece Tunar",
    customerPhone: "05321114455",
    customerEmail: "ece@example.com",
    recipientName: "Aylin Tunar",
    recipientPhone: "05321114466",
    deliveryDate: "2026-04-18",
    deliverySlot: "15:00 - 18:00",
    cardMessage: "Yeni isinde basarilar.",
    note: "",
    addressSnapshotJson:
      '{"city":"Istanbul","district":"Uskudar","neighborhood":"Altunizade","addressLine":"Kislaonu Sok. No:4"}',
    items: [
      {
        id: "order-2-item-1",
        productId: "p4",
        productName: "Sampanya Ton Premium Tasarim",
        variantName: "Buyuk",
        quantity: 1,
        unitPrice: 1590,
        totalPrice: 1590,
      },
    ],
    createdAt: "2026-04-17T14:20:00.000Z",
    updatedAt: "2026-04-18T11:00:00.000Z",
  },
];

export const seedInquiries: WholesaleInquiry[] = [
  {
    id: "inq-1",
    companyName: "Mavi Ajans",
    fullName: "Zeynep Yildiz",
    phone: "05345556677",
    email: "zeynep@maviajans.com",
    eventType: "Lansman",
    eventDate: "2026-05-02",
    quantity: 50,
    budget: 18000,
    city: "Istanbul",
    district: "Besiktas",
    details: "Sahne ve masa ustu duzenlemeleri gerekiyor.",
    status: "REVIEWING",
    createdAt: "2026-04-16T10:00:00.000Z",
    updatedAt: "2026-04-17T09:30:00.000Z",
  },
  {
    id: "inq-2",
    companyName: "Perla Hotel",
    fullName: "Mert Dogan",
    phone: "05346667788",
    email: "mert@perlahotel.com",
    eventType: "Lobi ve restoran haftalik duzenleme",
    eventDate: "2026-04-25",
    quantity: 20,
    budget: 9000,
    city: "Istanbul",
    district: "Sisli",
    details: "Haftalik taze cicek rotasyonu icin fiyat teklifi istiyoruz.",
    status: "QUOTED",
    createdAt: "2026-04-15T13:00:00.000Z",
    updatedAt: "2026-04-16T18:15:00.000Z",
  },
];

export const contentPages: ContentPage[] = [
  {
    id: "content-1",
    title: "Gizlilik Politikasi",
    slug: "gizlilik-politikasi",
    seoTitle: "Gizlilik Politikasi | Riva Çiçekçilik",
    seoDescription: "Kisisel verilerin islenmesi ve korunmasina dair bilgilendirme.",
    isPublished: true,
    content:
      "Riva Çiçekçilik, siparis ve iletisim sureclerinde paylasilan bilgileri sadece hizmetin sunulmasi, siparis takibi ve yasal zorunluluklar kapsaminda kullanir. Veriler izinsiz ucuncu taraflarla pazarlama amacli paylasilmaz.",
  },
  {
    id: "content-2",
    title: "Mesafeli Satis Sozlesmesi",
    slug: "mesafeli-satis-sozlesmesi",
    seoTitle: "Mesafeli Satis Sozlesmesi | Riva Çiçekçilik",
    seoDescription: "Siparis, teslimat ve cayma sartlarini aciklayan sozlesme.",
    isPublished: true,
    content:
      "Siparis olusturuldugunda, urun bilgileri, teslimat tarihi, odeme sekli ve toplam tutar kullaniciya acik bicimde sunulur. Canli urunlerin dogasi geregi cayma ve iade kosullari urun ozelinde degisebilir.",
  },
  {
    id: "content-3",
    title: "On Bilgilendirme Formu",
    slug: "on-bilgilendirme-formu",
    seoTitle: "On Bilgilendirme Formu | Riva Çiçekçilik",
    seoDescription: "Siparis oncesi temel bilgilendirme ozeti.",
    isPublished: true,
    content:
      "Magaza unvani, iletisim bilgileri, teslimat kapsami, urun nitelikleri, toplam bedel ve odeme sekli siparis oncesi kullaniciya gosterilir. Siparisin tamamlanmasiyla bu bilgilendirme kabul edilmis sayilir.",
  },
  {
    id: "content-4",
    title: "Teslimat ve Iade",
    slug: "teslimat-ve-iade",
    seoTitle: "Teslimat ve Iade | Riva Çiçekçilik",
    seoDescription: "Teslimat saatleri, iade ve iptal kosullari.",
    isPublished: true,
    content:
      "Ayni gun teslimat uygunlugunda siparisler cutoff saatine kadar ayni gun cikar. Canli urunler nedeniyle teslim edildi statulu siparislerde iade politikasi kalite sorunu veya hasar durumlariyla sinirlidir.",
  },
];

export const faqs = [
  {
    question: "Ayni gun teslimat var mi?",
    answer:
      "Kadikoy ve yakin bolgelerde saat 15:00'e kadar verilen siparislerde ayni gun teslimat sunuyoruz.",
  },
  {
    question: "Kart notu ekleyebilir miyim?",
    answer:
      "Evet. Urun detayinda ve checkout ekraninda kisa bir kart notu ekleyebilirsin.",
  },
  {
    question: "Toptan taleplere ne kadar surede donuyorsunuz?",
    answer:
      "Calisma saatleri icindeki taleplere genelde 1-2 saat icinde geri donuyoruz.",
  },
  {
    question: "Kapida odeme var mi?",
    answer:
      "MVP asamasinda secili bolgelerde kapida odeme ve havale secenekleri desteklenir.",
  },
];

export const trustHighlights = [
  "Yerel cicekciden dogrudan fiyatlama",
  "Ayni gun veya planli teslimat secenekleri",
  "WhatsApp destek hatti gorunur",
  "Bireysel ve toptan alim icin tek platform",
];

export const routeMap = [
  "/",
  "/arama",
  "/kategori/[slug]",
  "/urun/[slug]",
  "/sepet",
  "/odeme",
  "/siparis-basarili",
  "/siparis-takip",
  "/toptan",
  "/admin",
];

export function getCategoryBySlug(slug: string) {
  return categories.find((category) => category.slug === slug);
}

export function getProductBySlug(slug: string) {
  return products.find((product) => product.slug === slug);
}

export function getProductsByCategory(slug: string, items: Product[] = products) {
  const category = getCategoryBySlug(slug);
  if (!category) {
    return [];
  }

  return items.filter(product => product.catalogTags?.includes(slug) || product.categoryId === category.id);
}

export function getCategoriesByGroup(group: Category["group"]) {
  return categories
    .filter((category) => category.isActive && category.group === group)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function getProductById(id: string) {
  return products.find((product) => product.id === id);
}

export function getCategoryById(id: string) {
  return categories.find((category) => category.id === id);
}

export function getSimilarProducts(product: Product) {
  return products
    .filter((item) => item.categoryId === product.categoryId && item.id !== product.id)
    .slice(0, 3);
}

export function getContentPage(slug: string) {
  return contentPages.find((page) => page.slug === slug);
}
