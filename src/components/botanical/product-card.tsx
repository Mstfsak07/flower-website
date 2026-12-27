import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { whatsappLink } from "@/lib/site-config";
import { available } from "@/lib/flower-stock";
import { getLocalizedProduct } from "@/lib/data";
import { displayPrice, salePrice } from "@/lib/flower-prices";
import type { Locale } from "@/lib/locale";
import type { Product } from "@/lib/types";
import { FlowerImage } from "./flower-image";

export function AskPrice({product, locale}: {product: Product; locale: Locale}) {
  const tr = locale === "tr";
  if (!available(product)) return <p className="mt-3 rounded-full bg-stone-200 px-4 py-2 text-sm font-bold text-stone-700">{tr ? "Stokta yok" : "Out of stock"}</p>;
  const amount = salePrice(product);
  const hasPrice = amount !== null;
  const price = displayPrice(amount ?? 0, locale, product.currency);
  const label = !hasPrice ? price : product.availabilityUnknown ? (tr ? "Stok Sor" : "Check stock") : "WhatsApp";
  const text = product.availabilityUnknown ? (tr ? `Merhaba, ${product.name} (${product.sku}) stokta var mı? Güncel fiyatını öğrenebilir miyim?` : `Hello, is ${product.name} (${product.sku}) available and what is the current price?`) : tr
    ? `Merhaba, ${product.name} (${product.sku}) için ${hasPrice ? price + " fiyatını ve teslimat saatini teyit edebilir miyiz?" : "fiyat ve teslimat bilgisi alabilir miyim?"}`
    : `Hello, could you confirm ${hasPrice ? "the " + price + " price" : "the price"} and delivery options for ${product.name} (${product.sku})?`;
  return <div className="mt-3 flex w-full flex-wrap items-center justify-between gap-x-2 gap-y-2">
    {hasPrice && <div>
      <p className="text-[11px] font-semibold text-[#73635b]">{tr ? "Fiyat" : "Price"}</p>
      <p className="text-lg font-extrabold tabular-nums text-[#8f2721] sm:text-xl">{price}</p>
    </div>}
    <a href={whatsappLink(text)} target="_blank" rel="noopener noreferrer"
      aria-label={label + " · " + product.name + (tr ? " için WhatsApp'tan bilgi al" : " · Enquire on WhatsApp")}
      className="inline-flex max-w-full min-h-11 items-center justify-center gap-2 rounded-full bg-[#28573e] px-2 sm:px-4 py-2 text-xs font-bold text-white transition hover:bg-[#173e2b] sm:text-sm">
      <MessageCircle size={16} aria-hidden />{label}
    </a>
  </div>;
}

export function BotanicalProductCard({ product: rawProduct, large = false, locale = "tr" }: { product: Product; large?: boolean; locale?: Locale }) {
  const product = getLocalizedProduct(rawProduct, locale);
  return <article className="group flex min-w-0 flex-col items-start">
    <Link href={`/urun/${product.slug}`} prefetch={false} className="flex w-full flex-1 flex-col">
      <span className="relative block aspect-[10/11] overflow-hidden rounded-2xl bg-[#f4eee8] sm:rounded-3xl">
        <FlowerImage src={product.images[0].imageUrl} alt={product.name} sizes={large ? "(max-width:767px) 100vw, (max-width:1023px) 50vw, (max-width:1240px) 32vw, 360px" : "(max-width:767px) calc(50vw - 24px), (max-width:1023px) 33vw, (max-width:1240px) 24vw, 280px"} />
      </span>
      <span className="mb-1 mt-4 text-[10px] font-bold uppercase tracking-widest text-[#80584b]">{product.shortDescription}</span>
      <h3 className="font-noto-serif text-base font-bold leading-snug text-[#342d29] group-hover:text-[#922821] sm:text-lg">{product.name}</h3>
    </Link>
    <AskPrice product={product} locale={locale}/>
  </article>;
}

