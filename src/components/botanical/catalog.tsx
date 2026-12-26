"use client";
import { whatsappBase, whatsappLink } from "@/lib/site-config";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { MessageCircle, Search } from "lucide-react";
import { available } from "@/lib/flower-stock";
import { getCategoriesByGroup, getLocalizedCategory, getLocalizedProduct, getProductsByCategory } from "@/lib/data";
import { displayPrice, salePrice } from "@/lib/flower-prices";
import type { Locale } from "@/lib/locale";
import type { Product } from "@/lib/types";

export const money = (value: number, locale: Locale = "tr") => new Intl.NumberFormat(locale === "tr" ? "tr-TR" : "en-US", { style: "currency", currency: "TRY", maximumFractionDigits: 0 }).format(value);

export function FlowerImage({ src, alt, sizes, prominent=false }: { src: string; alt: string; sizes: string; prominent?:boolean }) {
  const [error, setError] = useState(0);
  const [source,setSource] = useState<string>();
  async function retry() {
    if (error || !src.startsWith("/riva-catalog/hd/")) return setError(n=>n+1);
    try {
      const {default:sources} = await import("../../../tools/flower-catalog/sources.json");
      setSource(sources.find(row => src.endsWith("/" + row.code + "." + row.images[0].split(".").pop()))?.images[0]);
    } finally { setError(1); }
  }
  const fallback = source?.replace("/S/", error === 1 ? "/XL/" : error === 2 ? "/L/" : "/S/");
  if (error > 3 || (error && !fallback)) return <span role="img" aria-label={alt} className="absolute inset-0 grid place-items-center px-3 text-center font-noto-serif text-[#7d211d]">{alt}</span>;
  return <Image alt={alt} fill quality={90} sizes={sizes} src={error && fallback ? fallback : src}
    unoptimized={error > 0 || src.startsWith("/api/flower-photo/")} referrerPolicy="no-referrer" onError={retry} loading={prominent ? "eager" : "lazy"} fetchPriority={prominent ? "high" : "auto"}
    className="object-cover object-center transition-transform duration-500 motion-safe:group-hover:scale-[1.035]" />;
}

export function AskPrice({product, locale}: {product: Product; locale: Locale}) {
  const tr = locale === "tr";
  if (!available(product)) return <p className="mt-3 rounded-full bg-stone-200 px-4 py-2 text-sm font-bold text-stone-700">{tr ? "Stokta yok" : "Out of stock"}</p>;
  const amount = salePrice(product);
  const hasPrice = amount !== null;
  const price = displayPrice(amount ?? 0, locale);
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

function normalized(text: string) {
  return text.toLocaleLowerCase("tr-TR").replaceAll("ı","i").normalize("NFD").replace(/[\u0300-\u036f]/g,"");
}

export function StorefrontPage({ products, locale, initialQuery = "" }: { products: Product[]; locale: Locale; initialQuery?: string }) {
  const tr = locale === "tr";
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState(initialQuery);
  const filters = [["all",tr ? "Tümü" : "All"], ...getCategoriesByGroup("type").filter(c => getProductsByCategory(c.slug, products).length).map(c => [c.slug, getLocalizedCategory(c, locale).name])];
  const terms = normalized(query.trim()).split(/\s+/);
  const visible = (filter === "all" ? products : getProductsByCategory(filter, products)).filter(p => {
    const haystack = normalized([p.name, getLocalizedProduct(p, "en").name, p.shortDescription, p.sku].join(" "));
    return terms.every(term => haystack.includes(term));
  });
  return <section className="mx-auto max-w-[1240px] px-4 pb-12 pt-12 lg:px-8">
    <p className="text-xs font-bold uppercase tracking-[.2em] text-[#a52d26]">Riva Çiçekçilik</p>
    <div className="mt-3 flex flex-wrap items-end justify-between gap-5">
      <h1 className="font-noto-serif text-4xl font-bold text-[#352c28] md:text-5xl">{tr ? "Çiçek koleksiyonu" : "Flower collection"}</h1>
      <label className="flex min-h-12 w-full items-center gap-3 rounded-full border border-[#dccdc1] bg-white px-5 focus-within:ring-2 focus-within:ring-[#28573e] sm:w-80">
        <Search size={18} aria-hidden/><input className="min-w-0 flex-1 text-sm outline-none" type="search" aria-label={tr?"Çiçek ara":"Search flowers"} placeholder={tr?"Çiçek ara":"Search flowers"} value={query} onChange={e=>setQuery(e.target.value)}/>
      </label>
    </div>
    <div id="shop-filters" className="mt-7 flex scroll-mt-24 flex-wrap gap-2">
      {filters.map(([key,label]) => <button key={key} aria-pressed={filter === key} onClick={()=>setFilter(key)} className={`min-h-11 rounded-full px-4 py-2.5 text-xs font-bold transition ${filter===key ? "bg-[#942820] text-white" : "border border-[#dfd4cb] bg-white text-[#625b55] hover:border-[#942820]"}`}>{label}</button>)}
    </div>
    <p aria-live="polite" className="my-6 text-sm text-[#625b55]">{visible.length} {tr ? "ürün" : "designs"} · {tr ? "Fiyat ve teslimatı WhatsApp’tan teyit edin." : "Confirm prices and delivery on WhatsApp."}</p>
    {visible.length === 0 && <button className="font-bold underline" onClick={()=>{setQuery("");setFilter("all");}}>{tr ? "Aramayı ve filtreleri temizle" : "Clear search and filters"}</button>}
    <div className="grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">{visible.map(p=><BotanicalProductCard key={p.id} product={p} locale={locale}/>)}</div>
  </section>;
}

export function ArrangementsPage({ products, locale }: { products: Product[]; locale: Locale }) {
  const tr = locale === "tr";
  const items = getProductsByCategory("aranjmanlar", products);
  return <div><section className="mx-auto max-w-[1240px] px-5 pb-12 pt-14 text-center lg:px-8"><p className="text-xs font-extrabold uppercase tracking-[.25em] text-[#a52d26]">{tr?"Riva imza koleksiyonu":"Riva signature collection"}</p><h1 className="mt-4 font-noto-serif text-4xl font-bold md:text-6xl">{tr?<>Her köşeye biraz <i className="font-normal text-[#a52d26]">doğa.</i></>:<>A touch of <i className="font-normal text-[#a52d26]">nature</i> in every corner.</>}</h1><p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-[#6e6761]">{tr?"El işçiliği seramikler, doğal kutular ve mevsimin en güzel çiçekleriyle hazırlanan atölye tasarımları.":"Atelier designs made with handcrafted ceramics, natural boxes and the finest seasonal flowers."}</p></section><section className="mx-auto grid max-w-[1240px] gap-12 px-5 md:grid-cols-2 lg:grid-cols-3 lg:px-8">{items.map(p=><BotanicalProductCard key={p.id} product={p} large locale={locale}/>)}</section><section className="mx-auto my-20 max-w-[1180px] overflow-hidden rounded-[32px] bg-[#f0dfd6] px-8 py-12 md:px-14"><p className="text-xs font-bold uppercase tracking-[.2em] text-[#8c332d]">{tr?"Kişiye özel":"Bespoke"}</p><h2 className="mt-3 max-w-xl font-noto-serif text-3xl font-bold md:text-5xl">{tr?"Hayalinizdeki aranjmanı birlikte tasarlayalım.":"Let's design the arrangement you imagine."}</h2><a href={whatsappBase} rel="noopener noreferrer" target="_blank" className="mt-7 inline-flex rounded-full bg-[#28573e] px-6 py-3 text-sm font-bold text-white">{tr?"WhatsApp'tan yazın":"Message us on WhatsApp"} →</a></section></div>;
}
