import type { Category } from "@/lib/types";

import flowers from "./flowers.json";

type CategoryDef = {
  name: string;
  slug: string;
  description: string;
  nameEn: string;
  descriptionEn: string;
};

export const productCategoryDefs: CategoryDef[] = [
  { slug: "buketler", name: "Buketler", nameEn: "Bouquets", description: "Riva Çiçekçilik · Buketler", descriptionEn: "Riva · Bouquets" },
  { slug: "guller", name: "Güller", nameEn: "Roses", description: "Riva Çiçekçilik · Güller", descriptionEn: "Riva · Roses" },
  { slug: "orkideler", name: "Orkideler", nameEn: "Orchids", description: "Riva Çiçekçilik · Orkideler", descriptionEn: "Riva · Orchids" },
  { slug: "aranjmanlar", name: "Aranjmanlar", nameEn: "Arrangements", description: "Riva Çiçekçilik · Aranjmanlar", descriptionEn: "Riva · Arrangements" },
  { slug: "saksi-cicekleri", name: "Saksı Çiçekleri", nameEn: "Potted Plants", description: "Riva Çiçekçilik · Saksı Çiçekleri", descriptionEn: "Riva · Potted Plants" },
  { slug: "papatyalar", name: "Papatyalar", nameEn: "Daisies", description: "Riva Çiçekçilik · Papatyalar", descriptionEn: "Riva · Daisies" },
  { slug: "kokina", name: "Kokina", nameEn: "Kokina", description: "Riva Çiçekçilik · Kokina", descriptionEn: "Riva · Kokina" },
  { slug: "lilyum", name: "Lilyumlar", nameEn: "Lilies", description: "Riva Çiçekçilik · Lilyumlar", descriptionEn: "Riva · Lilies" },
  { slug: "gul-buketleri", name: "Gül Buketleri", nameEn: "Rose Bouquets", description: "Riva Çiçekçilik · Gül Buketleri", descriptionEn: "Riva · Rose Bouquets" },
  { slug: "kutuda-cicek", name: "Kutuda Çiçek", nameEn: "Flower Boxes", description: "Riva Çiçekçilik · Kutuda Çiçek", descriptionEn: "Riva · Flower Boxes" },
  { slug: "vazoda-cicek", name: "Vazoda Çiçek", nameEn: "Vase Flowers", description: "Riva Çiçekçilik · Vazoda Çiçek", descriptionEn: "Riva · Vase Flowers" },
  { slug: "terrariumlar", name: "Teraryum ve Sukulent", nameEn: "Terrariums and Succulents", description: "Riva Çiçekçilik · Teraryum ve Sukulent", descriptionEn: "Riva · Terrariums and Succulents" },
  { slug: "bonsai", name: "Bonsai", nameEn: "Bonsai", description: "Riva Çiçekçilik · Bonsai", descriptionEn: "Riva · Bonsai" },
  { slug: "dugun-acilis-celenkleri", name: "Çelenkler", nameEn: "Wreaths", description: "Riva Çiçekçilik · Çelenkler", descriptionEn: "Riva · Wreaths" },
];

export const occasionCategoryDefs: CategoryDef[] = [
  { name: "Sevgiliye", slug: "sevgiliye", description: "Sevdiğinize duygularınızı çiçeklerle anlatın.", nameEn: "For Your Love", descriptionEn: "Say it with flowers to the one you love." },
  { name: "Arkadaşa", slug: "arkadasa", description: "Arkadaşınızı mutlu edecek samimi çiçekler.", nameEn: "For a Friend", descriptionEn: "Warm flowers that will make a friend smile." },
  { name: "Doğum Günü", slug: "dogum-gunu", description: "Doğum günü için neşeli ve renkli çiçekler.", nameEn: "Birthday", descriptionEn: "Cheerful, colorful flowers for birthdays." },
  { name: "Geçmiş Olsun", slug: "gecmis-olsun", description: "Moral veren, iyileşmeyi hızlandıran çiçekler.", nameEn: "Get Well Soon", descriptionEn: "Uplifting flowers to wish someone a quick recovery." },
  { name: "Özür Dileme", slug: "ozur-dileme", description: "Özrünüzü çiçeklerin diliyle iletin.", nameEn: "Apology", descriptionEn: "Say sorry in the language of flowers." },
  { name: "Açılış", slug: "acilis", description: "Yeni açılan iş yerleri için şık çiçekler.", nameEn: "Opening", descriptionEn: "Elegant flowers for newly opened businesses." },
  { name: "Düğün & Nikah", slug: "dugun-nikah", description: "Düğün ve nikah için özel tasarımlar.", nameEn: "Wedding & Engagement", descriptionEn: "Special designs for weddings and engagements." },
  { name: "Bebek & Doğum", slug: "bebek-dogum", description: "Yeni bir hayata hoş geldin çiçekleri.", nameEn: "Baby & Newborn", descriptionEn: "Flowers to welcome a new life." },
  { name: "Yeni İş & Görev", slug: "yeni-is-gorev", description: "Yeni iş ve görev tebriği için çiçekler.", nameEn: "New Job & Role", descriptionEn: "Flowers to congratulate a new job or role." },
];

export const allCategoryDefs = [
  ...productCategoryDefs.map((def) => ({ ...def, group: "type" as const })),
  ...occasionCategoryDefs.map((def) => ({ ...def, group: "occasion" as const })),
];

// Gecici gorseller: gercek kategori gorselleri eklenene kadar mevcut yerel urun fotograflari doner.
const placeholderImages = [
  "/products/rose-classic.jpg",
  "/products/mixed-delicate.jpg",
  "/products/rose-pastel.jpg",
  "/products/white-daisies.jpg",
  "/products/lavender-bouquet.jpg",
  "/products/violet-cluster.jpg",
  "/products/rose-soft.jpg",
];

export function categoryIdForSlug(slug: string) {
  return `cat-${slug}`;
}

function categoryPhoto(slug: string) {
  const flower = flowers.find(item => item.tags.includes(slug));
  return flower ? `/riva-catalog/hd/${flower.code}.${flower.ext}` : undefined;
}

export function buildCategories(): Category[] {
  return allCategoryDefs.map((def, index) => ({
    id: categoryIdForSlug(def.slug),
    name: def.name,
    slug: def.slug,
    description: def.description,
    imageUrl: categoryPhoto(def.slug) ?? placeholderImages[index % placeholderImages.length],
    isActive: true,
    sortOrder: index + 1,
    group: def.group,
  }));
}

export const categoryTranslationsEn: Record<string, { name: string; description: string }> =
  Object.fromEntries(allCategoryDefs.map((def) => [def.slug, { name: def.nameEn, description: def.descriptionEn }]));

export const productOccasions: Record<string, string[]> =
  Object.fromEntries(flowers.map(row => [row.slug, row.tags.filter(tag => occasionCategoryDefs.some(c => c.slug === tag))]));
