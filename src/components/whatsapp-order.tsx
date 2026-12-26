"use client";
import { whatsappLink } from "@/lib/site-config";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, MessageCircle, Phone, X } from "lucide-react";
import type { Locale } from "@/lib/locale";

const templates = {
  tr: [
    ["Çiçek siparişi", "Merhaba, çiçek siparişi vermek istiyorum. Bugün hangi tasarımları hazırlayabilirsiniz?"],
    ["Bugün teslimat", "Merhaba, bugün Antalya'da teslimat yapabilir misiniz? Mahalle ve teslimat saati için bilgi almak istiyorum."],
    ["Özel buket", "Merhaba, bütçeme ve renk tercihlerime göre özel bir buket hazırlatmak istiyorum."],
    ["Fiyat ve stok", "Merhaba, güncel fiyat ve stok bilgisi alabilir miyim?"],
  ],
  en: [
    ["Order flowers", "Hello, I'd like to order flowers. Which designs are available today?"],
    ["Delivery today", "Hello, can you deliver in Antalya today? Could you help with the delivery area and time?"],
    ["Custom bouquet", "Hello, I'd like a custom bouquet based on my budget and colour preferences."],
    ["Price and stock", "Hello, could you confirm the price and availability?"],
  ],
};

export function WhatsAppOrder({locale,path,item,closed=false}:{locale:Locale;path:string;item?:string;closed?:boolean}) {
  const tr = locale === "tr";
  const product = path.startsWith("/urun/");
  const options = templates[locale].map(([label, message], i) => [
    label,
    product && i===0 ? (tr ? "Merhaba, bu çiçeği sipariş etmek istiyorum. Stok ve teslimat durumunu öğrenebilir miyim?" : "Hello, I'd like to order this design. Is it available for delivery?") : message,
  ]);
  if (closed) {
    options[0] = tr ? ["Stok bildirimi","Merhaba, bu ürün yeniden stokta olduğunda haber verebilir misiniz?"] : ["Stock alert","Hello, could you let me know when this product is back in stock?"];
    options[1] = tr ? ["Benzer çiçek","Bu ürüne benzer hangi çiçekler şu an stokta?"] : ["Similar designs","Which similar flowers are available now?"];
  }
  const [open,setOpen] = useState(false);
  const [choice,setChoice] = useState(0);
  const [draft,setDraft] = useState(options[0][1]);
  const box = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  useEffect(()=>{
    if (!open) return;
    closeButton.current?.focus();
    function key(e:KeyboardEvent) {
      if (e.key === "Escape") { setOpen(false); toggle.current?.focus(); }
    }
    function outside(e:PointerEvent) {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("keydown",key);
    document.addEventListener("pointerdown",outside);
    return ()=>{document.removeEventListener("keydown",key); document.removeEventListener("pointerdown",outside);};
  },[open]);
  const text = draft.trim() + (product && open && typeof window !== "undefined" ? "\n"+(item ? item+"\n" : "")+window.location.origin+path : "");
  const title = closed ? (tr ? "Stok bilgisi" : "Check availability") : tr ? "WhatsApp ile sipariş" : "Order on WhatsApp";
  return <div ref={box} className="wa-panel fixed bottom-[calc(6.25rem+env(safe-area-inset-bottom))] right-4 z-[80] flex flex-col items-end gap-3 lg:bottom-6 lg:right-6">
    {open && <section role="dialog" aria-label={title} id="wa-order" className="max-h-[calc(100dvh-12rem)] w-[min(22rem,calc(100vw-2rem))] overflow-y-auto rounded-3xl border border-stone-200 bg-white text-stone-900 shadow-2xl lg:max-h-[calc(100dvh-8rem)]">
      <div className="flex items-center justify-between bg-[#174c37] px-5 py-4 text-white">
        <div><p className="text-xs text-emerald-100">Riva Çiçekçilik</p><h2 className="mt-1 font-noto-serif text-lg font-bold">{title}</h2></div>
        <button ref={closeButton} aria-label={tr?"Kapat":"Close"} onClick={()=>{setOpen(false);toggle.current?.focus();}} className="rounded-full p-3 hover:bg-white/15"><X size={20}/></button>
      </div>
      <div className="p-4">
        <p className="mb-3 text-sm">{tr?"Bir mesaj seçip düzenleyebilirsiniz.":"Choose a message and edit it."}</p>
        <div className="grid grid-cols-2 gap-2">{options.map(([label,message],i)=><button key={label} aria-pressed={choice===i}
          onClick={()=>{setChoice(i);setDraft(message);}} className="min-h-11 rounded-xl border border-stone-200 px-2 text-xs font-semibold aria-pressed:border-[#286446] aria-pressed:bg-[#eaf5ec] aria-pressed:text-[#174c37]">{label}</button>)}</div>
        <textarea aria-label={tr?"Sipariş mesajı":"Order message"} maxLength={800} rows={4} className="mt-4 w-full resize-y rounded-xl border border-stone-300 p-3 text-base leading-6 focus:outline-[#286446]" value={draft} onChange={e=>setDraft(e.target.value)}/>
        {product && <p className="mt-1 text-xs text-stone-600">{tr?"Ürün bağlantısı mesaja eklenecek.":"The product link will be included."}</p>}
        <a target="_blank" rel="noopener noreferrer" aria-disabled={!draft.trim()} href={draft.trim() ? whatsappLink(text) : undefined} className="mt-3 flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#28573e] text-sm font-bold text-white aria-disabled:opacity-50">{tr?"WhatsApp’ta aç":"Open WhatsApp"} <ArrowUpRight size={17}/></a>
      </div>
    </section>}
    <button ref={toggle} type="button" onClick={()=>setOpen(v=>!v)} aria-label={title} aria-expanded={open} aria-controls={open?"wa-order":undefined}
      className="relative grid size-12 lg:size-14 place-items-center rounded-full bg-[#28573e] text-white shadow-[0_8px_24px_#14532d40] ring-2 ring-white transition-transform hover:scale-105">
      {!open && <span aria-hidden className="absolute inset-1 rounded-full bg-emerald-500/40 motion-safe:animate-[ping_2.6s_ease-out_infinite]"/>}
      {open ? <X/> : <><MessageCircle className="relative" size={34} strokeWidth={1.9}/><Phone className="absolute" size={15} fill="currentColor"/></>}
    </button>
  </div>;
}
