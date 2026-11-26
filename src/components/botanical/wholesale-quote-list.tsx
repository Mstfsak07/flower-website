"use client";

import { MessageCircle, Minus, Plus, Trash2 } from "lucide-react";

import { useWholesaleQuote } from "@/components/providers/wholesale-quote-provider";
import type { Locale } from "@/lib/locale";
import type { WholesaleSaleUnit } from "@/lib/types";

const saleUnitLabels: Record<WholesaleSaleUnit, Record<Locale, string>> = {
  UNIT: { tr: "adet", en: "unit" },
  BUNCH: { tr: "demet", en: "bunch" },
  PACK: { tr: "paket", en: "pack" },
  BOX: { tr: "kutu", en: "box" },
};

export function WholesaleQuoteList({ locale }: { locale: Locale }) {
  const tr = locale === "tr";
  const { items, removeItem, updateQuantity, whatsappHref } = useWholesaleQuote();

  if (items.length === 0) {
    return (
      <div className="rounded-[1.5rem] border border-dashed border-[#d9cbc1] bg-[#fcf9f4] px-5 py-6 text-sm leading-6 text-[#6e6761]">
        {tr
          ? "Katalogdan ürün eklediğinizde düzenlenebilir teklif listeniz burada görünür."
          : "Your editable quote list will appear here after you add products from the catalog."}
      </div>
    );
  }

  return (
    <section aria-labelledby="quote-list-heading" className="rounded-[1.75rem] border border-[#d9e3db] bg-[#edf3eb] p-5 sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#315944]">{tr ? "Geçici Liste" : "Temporary List"}</p>
          <h3 className="mt-2 font-noto-serif text-2xl font-semibold text-[#2f493b]" id="quote-list-heading">
            {tr ? "Teklif listeniz" : "Your quote list"}
          </h3>
        </div>
        <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-[#315944]">{items.length}</span>
      </div>

      <ul className="mt-5 space-y-3">
        {items.map((item) => (
          <li className="rounded-2xl border border-[#d6e1d8] bg-white p-4" key={item.wholesaleProductId}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-noto-serif text-lg font-semibold text-[#352c28]">{item.productName}</p>
                <p className="mt-1 text-xs text-[#6e6761]">{saleUnitLabels[item.saleUnit][locale]}</p>
              </div>
              <button
                aria-label={tr ? `${item.productName} ürününü listeden çıkar` : `Remove ${item.productName} from list`}
                className="grid size-9 place-items-center rounded-full text-[#9b3e38] transition hover:bg-[#fff0ee]"
                onClick={() => removeItem(item.wholesaleProductId)}
                type="button"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
            <div className="mt-3 flex items-center justify-between gap-3">
              <span className="text-xs text-[#6e6761]">{tr ? "Miktar" : "Quantity"}</span>
              <div className="flex items-center rounded-full border border-[#d9ccc3] bg-[#fffdfa] p-1">
                <button
                  aria-label={tr ? "Miktarı azalt" : "Decrease quantity"}
                  className="grid size-8 place-items-center rounded-full hover:bg-[#f1e7df] disabled:opacity-35"
                  disabled={item.quantity - item.packageQuantity < item.minimumOrderQuantity}
                  onClick={() => updateQuantity(item.wholesaleProductId, item.quantity - item.packageQuantity)}
                  type="button"
                >
                  <Minus className="size-3.5" />
                </button>
                <input
                  aria-label={tr ? `${item.productName} miktarı` : `${item.productName} quantity`}
                  className="w-16 bg-transparent text-center text-sm font-bold outline-none"
                  min={item.minimumOrderQuantity}
                  onChange={(event) => updateQuantity(item.wholesaleProductId, Number(event.target.value))}
                  step={item.packageQuantity}
                  type="number"
                  value={item.quantity}
                />
                <button
                  aria-label={tr ? "Miktarı artır" : "Increase quantity"}
                  className="grid size-8 place-items-center rounded-full hover:bg-[#f1e7df]"
                  onClick={() => updateQuantity(item.wholesaleProductId, item.quantity + item.packageQuantity)}
                  type="button"
                >
                  <Plus className="size-3.5" />
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <a
        className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#25a956] px-5 text-sm font-bold text-white transition hover:bg-[#1f8e49] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25a956] focus-visible:ring-offset-2"
        href={whatsappHref}
        rel="noreferrer"
        target="_blank"
      >
        <MessageCircle className="size-5" />
        {tr ? "Listeyi WhatsApp ile Gönder" : "Send List via WhatsApp"}
      </a>
      <p className="mt-3 text-center text-[11px] leading-5 text-[#617368]">
        {tr
          ? "WhatsApp bağlantısı sipariş oluşturmaz; yalnızca teklif mesajını hazırlar."
          : "The WhatsApp link does not create an order; it only prepares a quote message."}
      </p>
    </section>
  );
}
