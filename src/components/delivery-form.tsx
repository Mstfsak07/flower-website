"use client";

import { useState, type FormEvent } from "react";

import { PriceInput } from "@/components/price-input";
import { deliverySchema, districtNames, hourSlots, neighbourhoodsByDistrict, type Delivery } from "@/lib/delivery";
import { currencies, currencyLabels, parseAmount } from "@/lib/money";

const card = "rounded-3xl border border-black/5 bg-white p-5 sm:p-7";
const field = "min-h-11 rounded-xl border border-stone-300 bg-white px-3 py-2 text-stone-900 focus:outline-green-800 disabled:bg-stone-100 disabled:text-stone-500";
const small = "min-h-9 rounded-full border border-stone-300 px-3 text-xs font-bold hover:bg-stone-100";
const fold = (text: string) => text.toLocaleLowerCase("tr-TR").replaceAll("ı", "i").normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export function DeliveryForm({ initial, writable }: { initial: Delivery; writable: boolean }) {
  const [selected, setSelected] = useState<Record<string, string[]>>(() => Object.fromEntries(
    Object.entries(initial.areas).map(([district, area]) => [district, area.neighbourhoods === "all" ? neighbourhoodsByDistrict[district] : area.neighbourhoods]),
  ));
  const [free, setFree] = useState<Record<string, boolean>>(() => Object.fromEntries(Object.entries(initial.areas).map(([district, area]) => [district, area.fee === 0])));
  const [open, setOpen] = useState("");
  const [query, setQuery] = useState("");
  const [custom, setCustom] = useState(Boolean(initial.customHours));
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const count = Object.keys(selected).length;

  function toggleDistrict(district: string, on: boolean) {
    setSelected((old) => {
      const next = { ...old };
      if (on) next[district] = neighbourhoodsByDistrict[district];
      else delete next[district];
      return next;
    });
    setOpen(on ? district : open === district ? "" : open);
    setQuery("");
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const fail = (text: string) => setMessage({ ok: false, text });
    const areas: Delivery["areas"] = {};
    for (const district of districtNames) {
      const names = selected[district];
      if (!names) continue;
      if (!names.length) return fail(`${district} için en az bir mahalle seçin veya ilçeyi kaldırın.`);
      const fee = free[district] ? 0 : parseAmount(String(form.get("fee:" + district) ?? ""));
      if (Number.isNaN(fee)) return fail(`${district} teslimat ücretini kontrol edin. Örnek: 150,00`);
      areas[district] = { neighbourhoods: names.length === neighbourhoodsByDistrict[district].length ? "all" : names, fee };
    }
    const customHours = custom ? String(form.get("customHours") ?? "").trim() : "";
    if (custom && !customHours) return fail("“Diğer” seçili. Saat aralığını yazın veya işareti kaldırın.");
    const parsed = deliverySchema.safeParse({ areas, currency: form.get("currency"), hours: form.getAll("hours"), customHours, note: form.get("note") });
    if (!parsed.success) return fail("Alanları kontrol edin. Süslü parantez kullanılamaz.");
    setSaving(true);
    setMessage(null);
    try {
      const response = await fetch("/api/admin/delivery", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
      if (!response.ok) throw new Error();
      setMessage({ ok: true, text: "Teslimat bilgileri kaydedildi." });
    } catch {
      fail("Kaydedilemedi. Oturumunuzu kontrol edip tekrar deneyin.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="space-y-5" onChange={() => setMessage(null)} onSubmit={save}>
      {writable ? null : <p className="rounded-2xl bg-amber-100 p-4 text-sm font-semibold" role="alert">Kayıt sistemi şu anda kullanılamıyor.</p>}
      <fieldset className="space-y-5" disabled={!writable}>
        <section className={card}>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-noto-serif text-2xl font-bold">İlçeler ve mahalleler</h2>
              <p className="mt-1 text-sm text-stone-600">Teslimat yaptığınız ilçeyi işaretleyin, altından mahalleleri seçin. {count} ilçe seçili.</p>
            </div>
            <label className="text-sm font-bold">Ücretlerin para birimi
              <select className={`${field} ml-2`} defaultValue={initial.currency} name="currency">
                {currencies.map((currency) => <option key={currency} value={currency}>{currencyLabels[currency]}</option>)}
              </select>
            </label>
          </div>
          <ul className="mt-5 divide-y divide-stone-100">
            {districtNames.map((district) => {
              const names = neighbourhoodsByDistrict[district];
              const chosen = selected[district];
              const expanded = Boolean(chosen) && open === district;
              const saved = initial.areas[district]?.fee;
              const matches = expanded ? names.filter((name) => fold(name).includes(fold(query.trim()))) : [];
              return (
                <li className="py-3" key={district}>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <label className="flex min-h-11 min-w-36 flex-1 cursor-pointer items-center gap-3 font-bold">
                      <input checked={Boolean(chosen)} className="size-5 accent-[#174534]" onChange={(event) => toggleDistrict(district, event.target.checked)} type="checkbox" />{district}
                    </label>
                    {chosen ? (
                      <>
                        <button aria-expanded={expanded} className={small} onClick={() => { setOpen(expanded ? "" : district); setQuery(""); }} type="button">
                          Mahalleler {chosen.length}/{names.length} {expanded ? "▴" : "▾"}
                        </button>
                        <label className="flex items-center gap-2 text-sm">Ücret
                          <PriceInput amount={saved || null} aria-label={`${district} teslimat ücreti`} className={`${field} w-28 text-right`} disabled={free[district]} name={"fee:" + district} />
                        </label>
                        <label className="flex min-h-11 items-center gap-2 text-sm">
                          <input checked={free[district] ?? false} className="size-5 accent-[#174534]" onChange={(event) => setFree({ ...free, [district]: event.target.checked })} type="checkbox" />Ücretsiz
                        </label>
                      </>
                    ) : null}
                  </div>
                  {expanded ? (
                    <div className="mt-3 rounded-2xl bg-[#f2f6f0] p-4">
                      <div className="flex flex-wrap gap-2">
                        <input aria-label={`${district} mahallelerinde ara`} className={`${field} min-w-40 flex-1`} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") event.preventDefault(); }} placeholder="Mahalle ara" type="search" value={query} />
                        <button className={`${small} bg-white`} onClick={() => setSelected({ ...selected, [district]: names })} type="button">Tümünü seç</button>
                        <button className={`${small} bg-white`} onClick={() => setSelected({ ...selected, [district]: [] })} type="button">Seçimi temizle</button>
                      </div>
                      <div className="mt-3 grid max-h-80 gap-x-4 overflow-y-auto sm:grid-cols-2 xl:grid-cols-3">
                        {matches.map((name) => (
                          <label className="flex min-h-10 cursor-pointer items-center gap-2.5 text-sm" key={name}>
                            <input checked={chosen.includes(name)} className="size-4 shrink-0 accent-[#174534]" onChange={(event) => setSelected({ ...selected, [district]: event.target.checked ? names.filter((item) => item === name || chosen.includes(item)) : chosen.filter((item) => item !== name) })} type="checkbox" />{name}
                          </label>
                        ))}
                        {matches.length ? null : <p className="py-3 text-sm text-stone-600">Eşleşen mahalle yok.</p>}
                      </div>
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-xs leading-5 text-stone-600">Ücreti ,00 olarak bırakırsanız sitede ücret yazılmaz, müşteri WhatsApp’tan sorar.</p>
        </section>

        <section className={card}>
          <h2 className="font-noto-serif text-2xl font-bold">Teslimat saatleri</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {hourSlots.map((slot) => (
              <label className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-stone-300 px-4 text-sm font-semibold has-checked:border-[#174534] has-checked:bg-[#e5f1e8]" key={slot}>
                <input className="size-4 accent-[#174534]" defaultChecked={initial.hours.includes(slot)} name="hours" type="checkbox" value={slot} />{slot}
              </label>
            ))}
            <label className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-stone-300 px-4 text-sm font-semibold has-checked:border-[#174534] has-checked:bg-[#e5f1e8]">
              <input checked={custom} className="size-4 accent-[#174534]" onChange={(event) => setCustom(event.target.checked)} type="checkbox" />Diğer
            </label>
          </div>
          {custom ? (
            <label className="mt-4 block text-sm font-bold">Saat aralığı
              <input autoFocus={!initial.customHours} className={`${field} mt-2 block w-full max-w-md font-normal`} defaultValue={initial.customHours} maxLength={80} name="customHours" placeholder="Örn. 09:30 – 11:45" />
            </label>
          ) : null}
        </section>

        <section className={card}>
          <label className="block"><span className="font-noto-serif text-2xl font-bold">Ek bilgi</span>
            <span className="mt-1 block text-sm text-stone-600">Teslimatla ilgili bir durum varsa yazın. Bütün ürünlerin sayfasında, açıklamanın altında görünür. Tek bir ürün için ürünün kendi ek bilgi kutusunu kullanın.</span>
            <textarea className={`${field} mt-3 block w-full`} defaultValue={initial.note} maxLength={500} name="note" placeholder="Örn. Bayram günlerinde teslimat yapılmaz." rows={3} />
          </label>
        </section>
      </fieldset>

      <div className="sticky bottom-3 flex flex-wrap items-center justify-end gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-lg">
        {message ? <p className={`flex-1 text-sm font-semibold ${message.ok ? "text-green-800" : "text-red-800"}`} role={message.ok ? "status" : "alert"}>{message.text}</p> : null}
        <button className="min-h-11 rounded-full bg-[#174534] px-6 text-sm font-bold text-white hover:bg-[#216247] disabled:opacity-60" disabled={!writable || saving} type="submit">{saving ? "Kaydediliyor…" : "Teslimatı kaydet"}</button>
      </div>
    </form>
  );
}
