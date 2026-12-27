"use client";

import { useState, type FormEvent } from "react";
import { MapPin, Plus, Trash2, Star, X } from "lucide-react";

import type { Locale } from "@/lib/locale";

type Address = {
  id: string;
  title: string;
  fullName: string;
  phone: string;
  city: string;
  district: string;
  neighborhood: string;
  addressLine: string;
  postalCode?: string;
  isDefault: boolean;
};

const EMPTY_FORM = {
  title: "",
  fullName: "",
  phone: "",
  city: "",
  district: "",
  neighborhood: "",
  addressLine: "",
  postalCode: "",
  isDefault: false,
};

export function AddressManager({ initialAddresses, locale }: { initialAddresses: Address[]; locale: Locale }) {
  const tr = locale === "tr";
  const [addresses, setAddresses] = useState<Address[]>(initialAddresses);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function updateField(field: string, value: string | boolean) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleCreate(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const response = await fetch("/api/account/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          ...form,
          postalCode: form.postalCode || undefined,
        }),
      });

      const body = await response.json();

      if (!response.ok) {
        throw new Error(body.message ?? "Adres eklenemedi.");
      }

      const newAddress = body.data as Address;

      if (newAddress.isDefault) {
        setAddresses((prev) =>
          [newAddress, ...prev.map((a) => ({ ...a, isDefault: false }))],
        );
      } else {
        setAddresses((prev) => [newAddress, ...prev]);
      }

      setForm(EMPTY_FORM);
      setShowForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Bir hata oluştu.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    setError(null);

    try {
      const response = await fetch(`/api/account/addresses/${id}`, {
        method: "DELETE",
        credentials: "same-origin",
      });

      if (!response.ok) {
        const body = await response.json();
        throw new Error(body.message ?? "Adres silinemedi.");
      }

      setAddresses((prev) => prev.filter((a) => a.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Bir hata oluştu.");
    } finally {
      setDeletingId(null);
    }
  }

  async function handleSetDefault(id: string) {
    setError(null);

    try {
      const response = await fetch(`/api/account/addresses/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ isDefault: true }),
      });

      if (!response.ok) {
        const body = await response.json();
        throw new Error(body.message ?? "Varsayılan adres değiştirilemedi.");
      }

      setAddresses((prev) =>
        prev.map((a) => ({ ...a, isDefault: a.id === id })),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Bir hata oluştu.");
    }
  }

  const fields: { key: "title" | "fullName" | "phone" | "city" | "district" | "neighborhood" | "addressLine" | "postalCode"; label: string; min?: number; max: number; type?: string; hint?: string; auto?: string; wide?: boolean }[] = [
    { key: "title", label: tr ? "Adres başlığı" : "Address name", min: 1, max: 64, hint: tr ? "Ev, iş" : "Home, work" },
    { key: "fullName", label: tr ? "Ad Soyad" : "Full name", min: 2, max: 128, auto: "name" },
    { key: "phone", label: tr ? "Telefon" : "Phone", min: 10, max: 20, type: "tel", hint: "05XX XXX XX XX", auto: "tel" },
    { key: "city", label: tr ? "İl" : "City", min: 2, max: 64 },
    { key: "district", label: tr ? "İlçe" : "District", min: 2, max: 64 },
    { key: "neighborhood", label: tr ? "Mahalle" : "Neighbourhood", min: 2, max: 128 },
    { key: "addressLine", label: tr ? "Açık adres" : "Street address", min: 5, max: 512, hint: tr ? "Sokak, bina no, daire no" : "Street, building, flat", auto: "street-address", wide: true },
    { key: "postalCode", label: tr ? "Posta kodu (isteğe bağlı)" : "Postal code (optional)", max: 10, auto: "postal-code" },
  ];
  const iconButton = "grid size-11 place-items-center rounded-full border border-[#e8dfd5] text-[#6e6761] transition hover:bg-[#f6e9e5] hover:text-[#8f2721] disabled:opacity-60";

  return (
    <div className="space-y-5">
      {error ? <p className="rounded-2xl bg-[#fbe9e7] px-5 py-4 text-sm text-[#8f2721]" role="alert">{error}</p> : null}

      {showForm ? (
        <form className="rounded-[28px] border border-[#e8dfd5] bg-white p-6 md:p-8" onSubmit={handleCreate}>
          <div className="flex items-start justify-between gap-4">
            <h2 className="font-noto-serif text-2xl font-bold text-[#7d211d]">{tr ? "Yeni adres" : "New address"}</h2>
            <button aria-label={tr ? "Formu kapat" : "Close form"} className={iconButton} onClick={() => { setShowForm(false); setForm(EMPTY_FORM); }} type="button"><X aria-hidden className="size-5" /></button>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            {fields.map((item) => (
              <div className={item.wide ? "sm:col-span-2" : undefined} key={item.key}>
                <label className="block text-sm font-bold text-[#393633]" htmlFor={"addr-" + item.key}>{item.label}</label>
                <input autoComplete={item.auto} className="mt-2 min-h-12 w-full rounded-2xl border border-[#d9ccc3] bg-white px-4 py-3 text-base text-[#221a1a] outline-none placeholder:text-[#857b74] focus:border-[#aa2e28]" id={"addr-" + item.key} maxLength={item.max} minLength={item.min} onChange={(event) => updateField(item.key, event.target.value)} placeholder={item.hint} required={Boolean(item.min)} type={item.type ?? "text"} value={form[item.key]} />
              </div>
            ))}
            <label className="flex min-h-12 cursor-pointer items-center gap-3 self-end text-sm font-bold text-[#393633]">
              <input checked={form.isDefault} className="size-5 accent-[#aa2e28]" onChange={(event) => updateField("isDefault", event.target.checked)} type="checkbox" />
              {tr ? "Varsayılan adresim olsun" : "Set as default address"}
            </label>
          </div>
          <button className="mt-7 min-h-12 rounded-full bg-[#aa2e28] px-7 text-sm font-bold text-white transition hover:bg-[#8d211d] disabled:opacity-60" disabled={saving} type="submit">
            {saving ? (tr ? "Kaydediliyor…" : "Saving…") : (tr ? "Adresi kaydet" : "Save address")}
          </button>
        </form>
      ) : (
        <button className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#aa2e28] px-6 text-sm font-bold text-white transition hover:bg-[#8d211d]" onClick={() => setShowForm(true)} type="button">
          <Plus aria-hidden className="size-4" />{tr ? "Yeni adres ekle" : "Add new address"}
        </button>
      )}

      {addresses.map((address) => (
        <article className="rounded-[28px] border border-[#e8dfd5] bg-white p-6" key={address.id}>
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="break-words font-noto-serif text-xl font-bold">{address.title}</h2>
                {address.isDefault ? <span className="rounded-full bg-[#e5f0e8] px-3 py-1 text-xs font-bold text-[#315944]">{tr ? "Varsayılan" : "Default"}</span> : null}
              </div>
              <p className="mt-3 break-words text-sm leading-7 text-[#59413e]">
                {address.fullName} · {address.phone}<br />
                {address.addressLine}<br />
                {address.neighborhood}, {address.district} / {address.city}{address.postalCode ? " · " + address.postalCode : ""}
              </p>
            </div>
            <div className="flex shrink-0 gap-2">
              {address.isDefault ? null : <button aria-label={(tr ? "Varsayılan yap: " : "Make default: ") + address.title} className={iconButton} onClick={() => handleSetDefault(address.id)} type="button"><Star aria-hidden className="size-4" /></button>}
              <button aria-label={(tr ? "Adresi sil: " : "Delete address: ") + address.title} className={iconButton} disabled={deletingId === address.id} onClick={() => handleDelete(address.id)} type="button"><Trash2 aria-hidden className="size-4" /></button>
            </div>
          </div>
        </article>
      ))}

      {!addresses.length && !showForm ? (
        <div className="rounded-[28px] border border-dashed border-[#d9ccc3] px-6 py-14 text-center">
          <MapPin aria-hidden className="mx-auto size-8 text-[#a52d26]" />
          <h2 className="mt-4 font-noto-serif text-2xl font-bold">{tr ? "Kayıtlı adresiniz yok" : "No saved addresses"}</h2>
          <p className="mt-2 text-sm text-[#6e6761]">{tr ? "Teslimat adreslerinizi buraya ekleyebilirsiniz." : "Add your delivery addresses here."}</p>
        </div>
      ) : null}
    </div>
  );
}
