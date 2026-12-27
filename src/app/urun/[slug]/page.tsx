import type { Metadata } from "next";
import { storefront } from "@/lib/live-flowers";
import { notFound } from "next/navigation";
import { BotanicalProductDetail } from "@/components/botanical/product-detail";
import { JsonLd } from "@/components/json-ld";
import { salePrice } from "@/lib/flower-prices";
import { toAbsoluteUrl } from "@/lib/site-url";
import { available } from "@/lib/flower-stock";
import { getLocale } from "@/lib/i18n";
import { deliveryTexts } from "@/lib/delivery";
import { readBusiness } from "@/lib/read-business";
export async function generateMetadata({params}: {params: Promise<{slug:string}>}): Promise<Metadata> {
  const {slug} = await params;
  const product = (await storefront()).find(item => item.slug === slug);
  if (!product) return {robots:{index:false}};
  const title = `${product.name} | Riva Çiçekçilik`;
  const description = product.description || product.shortDescription;
  return {
    title,
    description,
    alternates: {canonical: "/urun/" + slug},
    openGraph: {title, description, images: [{url:product.images[0].imageUrl, alt:product.name}]},
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const locale = await getLocale();
  const products = await storefront();
  const product = products.find(item => item.slug === slug);
  if (!product) notFound();
  const similar = products.filter(item => item.id !== product.id && available(item))
    .sort((a,b) => Number(b.categoryId === product.categoryId) - Number(a.categoryId === product.categoryId)).slice(0,4);
  const price = salePrice(product);
  const { delivery } = await readBusiness();
  const url = toAbsoluteUrl("/urun/" + slug);
  return <>
    <JsonLd data={{
      "@context": "https://schema.org", "@type": "Product",
      name: product.name, sku: product.sku, url,
      image: product.images.map(image => toAbsoluteUrl(image.imageUrl)),
      offers: price && available(product) ? {
        "@type": "Offer", price, priceCurrency: product.currency ?? "TRY", url,
        availability: product.availabilityUnknown ? undefined : "https://schema.org/InStock",
      } : undefined,
    }}/>
    <BotanicalProductDetail product={product} similar={similar} locale={locale} delivery={delivery && deliveryTexts(delivery, locale)} />
  </>;
}
