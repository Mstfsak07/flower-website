"use client";

import { useState } from "react";
import { toast } from "sonner";

import type {
  AdminWholesaleCatalogData,
  AdminWholesaleProduct,
  AdminWholesaleProductOption,
  WholesaleSaleUnit,
} from "@/lib/types";

const saleUnitLabels: Record<WholesaleSaleUnit, string> = {
  UNIT: "Adet",
  BUNCH: "Demet",
  PACK: "Paket",
  BOX: "Kutu",
};

async function readApiResponse<T>(response: Response): Promise<T> {
  const body = (await response.json().catch(() => ({}))) as T & { error?: string };
  if (!response.ok) {
    throw new Error(body.error || "İşlem tamamlanamadı.");
  }
  return body;
}

function ListingEditor({
  listing,
  onDelete,
  onUpdate,
}: {
  listing: AdminWholesaleProduct;
  onDelete: (listing: AdminWholesaleProduct) => void;
  onUpdate: (listing: AdminWholesaleProduct) => void;
}) {
  const [price, setPrice] = useState(listing.price?.toString() ?? "");
  const [minimumOrderQuantity, setMinimumOrderQuantity] = useState(listing.minimumOrderQuantity);
  const [packageQuantity, setPackageQuantity] = useState(listing.packageQuantity);
  const [saleUnit, setSaleUnit] = useState(listing.saleUnit);
  const [isActive, setIsActive] = useState(listing.isActive);
  const [pending, setPending] = useState(false);

  async function save() {
    setPending(true);
    try {
      const response = await fetch(`/api/admin/wholesale-products/${listing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          price: price.trim() === "" ? null : Number(price),
          minimumOrderQuantity,
          packageQuantity,
          saleUnit,
          isActive,
        }),
      });
      const result = await readApiResponse<{ listing: AdminWholesaleProduct }>(response);
      onUpdate(result.listing);
      toast.success("Toptan ürün güncellendi.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Toptan ürün güncellenemedi.");
    } finally {
      setPending(false);
    }
  }

  async function remove() {
    if (!window.confirm(`${listing.productName} toptan satıştan kaldırılsın mı? Perakende ürün silinmez.`)) {
      return;
    }
    setPending(true);
    try {
      const response = await fetch(`/api/admin/wholesale-products/${listing.id}`, { method: "DELETE" });
      await readApiResponse(response);
      onDelete(listing);
      toast.success("Ürün yalnızca toptan satıştan kaldırıldı.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Toptan ürün kaldırılamadı.");
    } finally {
      setPending(false);
    }
  }

  return (
    <article className="panel p-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[.18em] text-[var(--color-accent)]">
            {listing.categoryName} · {listing.productSku}
          </p>
          <h2 className="mt-2 font-serif text-2xl text-[var(--color-ink)]">{listing.productName}</h2>
          {!listing.productIsActive ? (
            <p className="mt-2 text-xs font-semibold text-[#aa2e28]">Perakende ürün pasif; vitrinde gösterilmez.</p>
          ) : null}
        </div>
        <span className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${isActive ? "bg-[#e6f4ea] text-[#27613e]" : "bg-[#f3e8e6] text-[#8b332d]"}`}>
          {isActive ? "Toptan aktif" : "Toptan pasif"}
        </span>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <label className="grid gap-2 text-sm font-semibold text-[var(--color-ink)]">
          Toptan fiyat
          <input className="min-h-11 rounded-xl border border-[var(--color-line)] bg-white px-3 font-normal" min="0" onChange={(event) => setPrice(event.target.value)} placeholder="Teklif için boş bırak" step="0.01" type="number" value={price} />
        </label>
        <label className="grid gap-2 text-sm font-semibold text-[var(--color-ink)]">
          Minimum miktar
          <input className="min-h-11 rounded-xl border border-[var(--color-line)] bg-white px-3 font-normal" min="1" onChange={(event) => setMinimumOrderQuantity(Number(event.target.value))} type="number" value={minimumOrderQuantity} />
        </label>
        <label className="grid gap-2 text-sm font-semibold text-[var(--color-ink)]">
          Paket / demet adedi
          <input className="min-h-11 rounded-xl border border-[var(--color-line)] bg-white px-3 font-normal" min="1" onChange={(event) => setPackageQuantity(Number(event.target.value))} type="number" value={packageQuantity} />
        </label>
        <label className="grid gap-2 text-sm font-semibold text-[var(--color-ink)]">
          Satış birimi
          <select className="min-h-11 rounded-xl border border-[var(--color-line)] bg-white px-3 font-normal" onChange={(event) => setSaleUnit(event.target.value as WholesaleSaleUnit)} value={saleUnit}>
            {Object.entries(saleUnitLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label className="flex min-h-11 items-center gap-3 self-end rounded-xl border border-[var(--color-line)] bg-white px-3 text-sm font-semibold text-[var(--color-ink)]">
          <input checked={isActive} onChange={(event) => setIsActive(event.target.checked)} type="checkbox" />
          Aktif
        </label>
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:justify-end">
        <button className="rounded-full border border-[#d8b7b2] px-5 py-2.5 text-sm font-semibold text-[#8b332d] transition hover:bg-[#fff0ee] disabled:opacity-50" disabled={pending} onClick={remove} type="button">
          Toptan Satıştan Kaldır
        </button>
        <button className="rounded-full bg-[var(--color-ink)] px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50" disabled={pending} onClick={save} type="button">
          {pending ? "Kaydediliyor…" : "Değişiklikleri Kaydet"}
        </button>
      </div>
    </article>
  );
}

export function AdminWholesaleProductManager({ initialData }: { initialData: AdminWholesaleCatalogData }) {
  const [listings, setListings] = useState(initialData.listings);
  const [availableProducts, setAvailableProducts] = useState(initialData.availableProducts);
  const [creating, setCreating] = useState(false);

  async function createListing(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setCreating(true);
    try {
      const price = String(data.get("price") ?? "").trim();
      const response = await fetch("/api/admin/wholesale-products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: data.get("productId"),
          price: price === "" ? null : Number(price),
          minimumOrderQuantity: Number(data.get("minimumOrderQuantity")),
          packageQuantity: Number(data.get("packageQuantity")),
          saleUnit: data.get("saleUnit"),
          isActive: data.get("isActive") === "on",
        }),
      });
      const result = await readApiResponse<{ listing: AdminWholesaleProduct }>(response);
      setListings((current) => [result.listing, ...current]);
      setAvailableProducts((current) => current.filter((product) => product.id !== result.listing.productId));
      form.reset();
      toast.success("Ürün toptan satışa açıldı.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Ürün toptan satışa açılamadı.");
    } finally {
      setCreating(false);
    }
  }

  function restoreProduct(listing: AdminWholesaleProduct) {
    const option: AdminWholesaleProductOption = {
      id: listing.productId,
      name: listing.productName,
      sku: listing.productSku,
      isActive: listing.productIsActive,
      categoryId: listing.categoryId,
      categoryName: listing.categoryName,
    };
    setListings((current) => current.filter((item) => item.id !== listing.id));
    setAvailableProducts((current) => [...current, option].toSorted((a, b) => a.name.localeCompare(b.name, "tr")));
  }

  return (
    <div className="space-y-6">
      <form className="panel p-6" onSubmit={createListing}>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[.18em] text-[var(--color-accent)]">Katalogdan Seç</p>
          <h2 className="mt-2 font-serif text-3xl text-[var(--color-ink)]">Ürünü toptan satışa aç</h2>
          <p className="mt-2 text-sm text-[var(--color-muted)]">Bu işlem perakende ürünün fiyat, stok veya aktiflik bilgisini değiştirmez.</p>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-6">
          <label className="grid gap-2 text-sm font-semibold xl:col-span-2">
            Perakende ürün
            <select className="min-h-11 rounded-xl border border-[var(--color-line)] bg-white px-3 font-normal" disabled={availableProducts.length === 0} name="productId" required>
              <option value="">Ürün seçin</option>
              {availableProducts.map((product) => (
                <option key={product.id} value={product.id}>{product.name} · {product.categoryName}{product.isActive ? "" : " (pasif)"}</option>
              ))}
            </select>
          </label>
          <label className="grid gap-2 text-sm font-semibold">Toptan fiyat<input className="min-h-11 rounded-xl border border-[var(--color-line)] bg-white px-3 font-normal" min="0" name="price" placeholder="Opsiyonel" step="0.01" type="number" /></label>
          <label className="grid gap-2 text-sm font-semibold">Minimum<input className="min-h-11 rounded-xl border border-[var(--color-line)] bg-white px-3 font-normal" defaultValue="1" min="1" name="minimumOrderQuantity" required type="number" /></label>
          <label className="grid gap-2 text-sm font-semibold">Paket adedi<input className="min-h-11 rounded-xl border border-[var(--color-line)] bg-white px-3 font-normal" defaultValue="1" min="1" name="packageQuantity" required type="number" /></label>
          <label className="grid gap-2 text-sm font-semibold">Satış birimi<select className="min-h-11 rounded-xl border border-[var(--color-line)] bg-white px-3 font-normal" defaultValue="UNIT" name="saleUnit">{Object.entries(saleUnitLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        </div>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label className="flex items-center gap-3 text-sm font-semibold"><input defaultChecked name="isActive" type="checkbox" /> Toptan vitrinde aktif</label>
          <button className="rounded-full bg-[#aa2e28] px-6 py-3 text-sm font-bold text-white disabled:opacity-50" disabled={creating || availableProducts.length === 0} type="submit">{creating ? "Kaydediliyor…" : "Toptan Satışa Aç"}</button>
        </div>
      </form>

      <div className="grid gap-4">
        {listings.map((listing) => (
          <ListingEditor
            key={listing.id}
            listing={listing}
            onDelete={restoreProduct}
            onUpdate={(updated) => setListings((current) => current.map((item) => item.id === updated.id ? updated : item))}
          />
        ))}
        {listings.length === 0 ? <div className="panel p-6 text-sm text-[var(--color-muted)]">Filtrelere uygun toptan ürün bulunamadı.</div> : null}
      </div>
    </div>
  );
}
