"use client";
import { whatsappBase } from "@/lib/site-config";

import { useState } from "react";
import { Search } from "lucide-react";
import { getCategoriesByGroup, getLocalizedCategory, getLocalizedProduct, getProductsByCategory } from "@/lib/data";
import type { Locale } from "@/lib/locale";
import type { Product } from "@/lib/types";
import { BotanicalProductCard } from "./product-card";

export const money = (value: number, locale: Locale = "tr") => new Intl.NumberFormat(locale === "tr" ? "tr-TR" : "en-US", { style: "currency", currency: "TRY", maximumFractionDigits: 0 }).format(value);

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
