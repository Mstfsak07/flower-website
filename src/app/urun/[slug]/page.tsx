import { storefront } from "@/lib/live-flowers";
import { notFound } from "next/navigation";
import { BotanicalProductDetail } from "@/components/botanical/product-detail";
import { available } from "@/lib/flower-stock";
import { getLocale } from "@/lib/i18n";
export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const locale = await getLocale();
  const products = await storefront();
  const product = products.find(item => item.slug === slug);
  if (!product) notFound();
  const similar = products.filter(item => item.id !== product.id && available(item))
    .sort((a,b) => Number(b.categoryId === product.categoryId) - Number(a.categoryId === product.categoryId)).slice(0,4);
  return <BotanicalProductDetail product={product} similar={similar} locale={locale} />;
}
