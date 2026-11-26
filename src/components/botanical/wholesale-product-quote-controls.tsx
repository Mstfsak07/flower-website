"use client";

import { ListPlus, Minus, Plus } from "lucide-react";
import { useState } from "react";

import {
  getInitialWholesaleQuantity,
  useWholesaleQuote,
} from "@/components/providers/wholesale-quote-provider";
import type { Locale } from "@/lib/locale";
import type { WholesaleCatalogItem } from "@/lib/types";

export function WholesaleProductQuoteControls({
  locale,
  product,
}: {
  locale: Locale;
  product: WholesaleCatalogItem;
}) {
  const tr = locale === "tr";
  const { addItem } = useWholesaleQuote();
  const minimumQuantity = getInitialWholesaleQuantity(product);
  const [quantity, setQuantity] = useState(minimumQuantity);
  const step = product.packageQuantity;

  return (
    <div className="mt-5 border-t border-[#eee3dc] pt-5">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold text-[#6e6761]">{tr ? "Teklif miktarı" : "Quote quantity"}</span>
        <div className="flex items-center rounded-full border border-[#dfd3ca] bg-[#fffdfa] p-1">
          <button
            aria-label={tr ? `${product.name} miktarını azalt` : `Decrease ${product.name} quantity`}
            className="grid size-9 place-items-center rounded-full text-[#59413e] transition hover:bg-[#f1e7df] disabled:cursor-not-allowed disabled:opacity-35"
            disabled={quantity <= minimumQuantity}
            onClick={() => setQuantity((current) => Math.max(minimumQuantity, current - step))}
            type="button"
          >
            <Minus className="size-4" />
          </button>
          <input
            aria-label={tr ? `${product.name} teklif miktarı` : `${product.name} quote quantity`}
            className="w-16 bg-transparent text-center text-sm font-bold text-[#352c28] outline-none"
            min={minimumQuantity}
            onChange={(event) => {
              const next = Number(event.target.value);
              if (Number.isInteger(next) && next >= minimumQuantity && next % step === 0) {
                setQuantity(next);
              }
            }}
            step={step}
            type="number"
            value={quantity}
          />
          <button
            aria-label={tr ? `${product.name} miktarını artır` : `Increase ${product.name} quantity`}
            className="grid size-9 place-items-center rounded-full text-[#59413e] transition hover:bg-[#f1e7df]"
            onClick={() => setQuantity((current) => current + step)}
            type="button"
          >
            <Plus className="size-4" />
          </button>
        </div>
      </div>
      <p className="mt-2 text-[11px] leading-5 text-[#81756f]">
        {tr
          ? `Minimum ${minimumQuantity}; ${step} ve katlarıyla güncellenir.`
          : `Minimum ${minimumQuantity}; adjusted in multiples of ${step}.`}
      </p>
      <button
        className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#aa2e28] px-4 text-xs font-bold text-white transition hover:bg-[#8d211d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#aa2e28] focus-visible:ring-offset-2"
        onClick={() => addItem(product, quantity)}
        type="button"
      >
        <ListPlus className="size-4" />
        {tr ? "Teklif Listesine Ekle" : "Add to Quote List"}
      </button>
    </div>
  );
}
