"use client";
import { WhatsAppOrder } from "../whatsapp-order";
import { available } from "@/lib/flower-stock";
import { useState } from "react";
import Link from "next/link";
import { getLocalizedProduct } from "@/lib/data";
import type { DeliveryTexts } from "@/lib/delivery";
import type { Locale } from "@/lib/locale";
import type { Product } from "@/lib/types";
import { AskPrice, BotanicalProductCard } from "./product-card";
import { FlowerImage } from "./flower-image";

export function BotanicalProductDetail({ product: original, similar, locale, delivery }: { product: Product; similar: Product[]; locale: Locale; delivery?: DeliveryTexts | null }) {
  const product = getLocalizedProduct(original, locale);
  const [index, setIndex] = useState(0);
  const tr = locale === "tr";
  return <div className="mx-auto max-w-[1180px] px-5 py-10">
    <WhatsAppOrder key={product.id} path={"/urun/"+product.slug} locale={locale} item={product.name+" ("+product.sku+")"} closed={!available(product)}/>
    <Link className="text-sm font-semibold text-[#7d211d]" href="/magaza">← {tr ? "Tüm çiçekler" : "All flowers"}</Link>
    <section className="mt-6 grid items-center gap-8 md:grid-cols-2 lg:gap-16">
      <div><div className="relative aspect-[10/11] overflow-hidden rounded-3xl bg-[#f4eee8]">
        <FlowerImage prominent key={index} src={(product.images[index] ?? product.images[0]).imageUrl} alt={product.name} sizes="(max-width:767px) 100vw, (max-width:1199px) 50vw, 540px"/>
      </div>
      {product.images.length > 1 && <div className="mt-4 flex gap-3 overflow-x-auto p-1">
        {product.images.map((image,i) => <button type="button" key={image.id} aria-pressed={index===i} onClick={()=>setIndex(i)}
          className="relative size-16 shrink-0 overflow-hidden rounded-xl aria-pressed:ring-2 aria-pressed:ring-[#9d3530]">
          <FlowerImage src={image.imageUrl} alt={product.name+" "+(i+1)} sizes="80px"/>
        </button>)}
      </div>}</div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-[#80584b]">{product.shortDescription} · {product.sku}</p>
        <h1 className="my-5 font-noto-serif text-3xl font-bold text-[#352c28] lg:text-5xl">{product.name}</h1>
        <p className="mb-3 max-w-md leading-7 text-[#625b55]">{product.description}</p>
        {[product.note, delivery?.note].filter(Boolean).map(note => <p key={note} className="mb-3 max-w-md whitespace-pre-line rounded-2xl border border-[#ecd9b8] bg-[#fdf6e7] px-4 py-3 text-sm leading-6 text-[#5c4520]">{note}</p>)}
        <AskPrice product={product} locale={locale}/>
        {delivery && (delivery.time || delivery.places.length > 0) && <div className="mt-6 max-w-md rounded-2xl border border-[#e8dfd5] bg-white px-4 py-3 text-sm leading-6 text-[#59413e]">
          <h2 className="font-noto-serif text-base font-bold text-[#7d211d]">{tr ? "Teslimat" : "Delivery"}</h2>
          {delivery.time && <p className="mt-1"><b>{tr ? "Saatler" : "Hours"}:</b> {delivery.time}</p>}
          {delivery.places.length > 0 && <details className="mt-1"><summary className="cursor-pointer py-1 font-bold">{tr ? "Teslimat bölgeleri" : "Delivery areas"} ({delivery.places.length})</summary>
            <ul className="mt-1 space-y-2">{delivery.places.map(place => <li key={place.district}><b>{place.district}</b>{place.fee && " · " + place.fee}<br/>{place.neighbourhoods}</li>)}</ul>
          </details>}
        </div>}
      </div>
    </section>
    <h2 className="mb-6 mt-14 font-noto-serif text-2xl font-bold">{tr ? "Diğer tasarımlar" : "More designs"}</h2>
    <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">{similar.map(item=><BotanicalProductCard key={item.id} product={item} locale={locale}/>)}</div>
  </div>;
}
