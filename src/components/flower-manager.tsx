"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { categories } from "@/lib/data";
import { available } from "@/lib/flower-stock";
import { displayPrice, salePrice } from "@/lib/flower-prices";
import type { Product } from "@/lib/types";
import { currencies, currencyLabels, parseAmount } from "@/lib/money";
import { PriceInput } from "./price-input";

const field = "mt-2 block min-h-11 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 font-normal text-stone-900 focus:outline-green-800";
const button = "inline-flex min-h-10 items-center justify-center rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-bold hover:bg-stone-100 disabled:opacity-50";
const primary = "inline-flex min-h-11 items-center justify-center rounded-full bg-[#174534] px-5 py-2 text-sm font-bold text-white hover:bg-[#216247] disabled:opacity-50";
const filters = [["active","Yayında"],["closed","Stok kapalı"],["low","Azalan stok"],["missing","Fiyat onayı bekleyen"],["featured","Öne çıkan"],["archive","Arşiv"]];
const types = categories.filter(c=>c.group==="type");
const errorText = (e:unknown) => e instanceof Error ? e.message : "İşlem tamamlanamadı.";
const normalize = (s:string)=>s.toLocaleLowerCase("tr-TR").replaceAll("ı","i").normalize("NFD").replace(/[\u0300-\u036f]/g,"");

async function send(command:object, body = new FormData()):Promise<Product> {
  body.set("command",JSON.stringify(command));
  const response = await fetch("/api/admin/flowers",{method:"POST",body});
  const result = await response.json().catch(()=>null);
  if (!response.ok || !result?.item) throw new Error(result?.error ?? (response.status===413 ? "Fotoğraflar fazla büyük. Daha az dosya seçin." : "Kayıt başarısız. Oturumu ve internet bağlantısını kontrol edin."));
  return result.item;
}

export function Inventory({items,writable}:{items:Product[];writable:boolean}) {
  const router = useRouter();
  const params = useSearchParams();
  const [changes,setChanges] = useState<Record<string, Product>>({});
  const rows = items.map(p => (changes[p.id]?.revision ?? "") > (p.revision ?? "") ? changes[p.id] : p);
  const [filter,setFilter] = useState(filters.find(([key])=>key===params.get("durum"))?.[0] ?? "active");
  const [query,setQuery] = useState("");
  const [category,setCategory] = useState("");
  const [pending,setPending] = useState("");
  const [message,setMessage] = useState("");
  const visible = rows.filter(p=>{
    if (filter==="archive" ? p.isActive : !p.isActive) return false;
    if (filter==="closed" && available(p)) return false;
    if (filter==="low" && (!available(p) || !p.stockTracking || p.stockQuantity>5)) return false;
    if (filter==="missing" && salePrice(p) !== null) return false;
    if (filter==="featured" && !p.isFeatured) return false;
    if (category && !p.catalogTags?.includes(category)) return false;
    return normalize(p.name+" "+p.sku).includes(normalize(query.trim()));
  });
  async function toggle(p:Product, action:"stock"|"archive") {
    if (action==="archive" && p.isActive && !window.confirm(p.name+" mağazadan kaldırılsın mı? Arşivden geri alabilirsiniz.")) return;
    setPending(p.id); setMessage("");
    try {
      const updated = await send({id:p.id, revision:p.revision, action, archived:p.isActive, closed:available(p)});
      setChanges(old=>({...old,[p.id]:updated}));
      setMessage(p.name + (action==="archive" ? (updated.isActive?" yayına alındı.":" arşivlendi.") : (available(updated)?" yeniden stokta.":" için stok kapatıldı.")));
      router.refresh();
    } catch(e) { setMessage(errorText(e)); }
    finally { setPending(""); }
  }
  return <div className="rounded-3xl border border-black/5 bg-white p-4 sm:p-6">
    <div className="flex flex-wrap items-center gap-3">
      <input placeholder="Ürün adı veya kodu" aria-label="Ürün ara" type="search" className="min-h-11 min-w-0 flex-1 rounded-xl border border-stone-200 px-4" value={query} onChange={e=>setQuery(e.target.value)}/>
      <select className="min-h-11 max-w-full rounded-xl border border-stone-200 px-3 text-sm" aria-label="Kategori" value={category} onChange={e=>setCategory(e.target.value)}>
        <option value="">Tüm kategoriler</option>{types.map(c=><option key={c.id} value={c.slug}>{c.name}</option>)}
      </select>
      {writable && <Link href="/admin/urunler/yeni" className={primary}>+ Ürün ekle</Link>}
    </div>
    <div className="my-4 flex flex-wrap gap-2">{filters.map(([key,label])=><button className={button+" aria-pressed:border-[#174534] aria-pressed:bg-[#e5f1e8]"} key={key} aria-pressed={filter===key} onClick={()=>setFilter(key)}>{label}</button>)}</div>
    <p role="status" className="mb-2 text-sm font-semibold text-[#365943]">{visible.length} ürün · {message || params.get("saved")==="1" && "Değişiklikler kaydedildi." || "Sonuçlar"}</p>
    {!visible.length && <p className="py-12 text-center text-stone-500">Bu filtrelerle eşleşen ürün yok.</p>}
    {visible.map(p=><article key={p.id} className="flex flex-wrap items-center gap-3 border-t border-stone-100 py-4">
      <Image src={p.images[0].imageUrl} alt="" width={66} height={76} unoptimized={p.images[0].imageUrl.startsWith("/api/")} className="h-[76px] w-[66px] rounded-xl bg-stone-100 object-cover"/>
      <div className="min-w-[145px] flex-1">
        <Link href={"/admin/urunler/"+p.id} className="text-sm font-bold hover:underline">{p.name}</Link>
        <p className="mt-1 text-xs text-stone-500">{p.sku} · {p.shortDescription}</p>
        <p className="mt-1 text-sm font-semibold">{displayPrice(p.basePrice,"tr",p.currency)} {salePrice(p) ? "· Onaylı" : p.basePrice ? "· Referans" : ""} <span className={available(p)?"text-green-800":"text-red-800"}> · {!p.isActive?"Arşivde":!available(p)?"Stok kapalı":p.stockTracking?p.stockQuantity+" adet":"Stok teyitsiz"}</span></p>
      </div>
      <div className="flex w-full flex-wrap gap-2 md:w-auto">
        {writable && <Link href={"/admin/urunler/"+p.id} className={button}>Düzenle</Link>}
        {p.isActive && <button disabled={!!pending || !writable} className={button+" text-green-900"} onClick={()=>p.stockTracking && !p.stockQuantity ? router.push("/admin/urunler/"+p.id) : void toggle(p,"stock")}>{pending===p.id?"Kaydediliyor…":available(p)?"Stok kapat":p.stockTracking && !p.stockQuantity?"Stok ekle":"Stok aç"}</button>}
        <button disabled={!!pending || !writable} className={button+" text-red-800"} onClick={()=>void toggle(p,"archive")}>{p.isActive?"Arşivle":"Geri yükle"}</button>
      </div>
    </article>)}
  </div>;
}

type Photo = { id:string; url:string; file?:Blob };

async function prepare(file:File):Promise<Photo> {
  if (!["image/png","image/jpeg","image/webp"].includes(file.type) || file.size>20000000)
    throw Error("20 MB altında JPG, PNG veya WebP seçin.");
  const bitmap = await createImageBitmap(file);
  const ratio = Math.min(1,1600/bitmap.width,1800/bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width=Math.max(1,Math.round(bitmap.width*ratio));
  canvas.height=Math.max(1,Math.round(bitmap.height*ratio));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw Error("Fotoğraf işlenemedi.");
  ctx.imageSmoothingQuality="high";
  ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error("Fotoğraf okunamadı.")),"image/webp",0.93));
  return {id:"new-"+crypto.randomUUID(), url:URL.createObjectURL(blob),file:blob};
}

export function FlowerEditor({product:p}:{product?:Product}) {
  const router=useRouter();
  const [photos,setPhotos]=useState<Photo[]>(p?.images.map(i=>({id:i.id,url:i.imageUrl})) ?? []);
  const [main,setMain]=useState(p?.catalogTags?.[0] ?? types[0].slug);
  const [tags,setTags]=useState<string[]>(p?.catalogTags ?? []);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const urls=useRef(new Set<string>());
  useEffect(()=>{const list=urls.current;return ()=>list.forEach(u=>URL.revokeObjectURL(u));},[]);

  async function add(files:File[]) {
    setError("");
    if (files.length+photos.length>6) {setError("Bir ürün için en fazla 6 fotoğraf seçebilirsiniz.");return;}
    setBusy(true);
    try {
      const extra:Photo[]=[];
      for(const file of files) {
        const photo=await prepare(file);
        urls.current.add(photo.url); extra.push(photo);
      }
      setPhotos(old=>[...old,...extra]);
    } catch(e) {setError(errorText(e));}
    finally {setBusy(false);}
  }

  async function save(e:FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form=new FormData(e.currentTarget);
    const price=parseAmount(String(form.get("price") ?? ""));
    if (price !== null && !(price>0)) {setError("Geçerli bir fiyat girin veya fiyatı boş bırakın.");return;}
    if (!photos.length) {setError("En az bir kapak fotoğrafı ekleyin.");return;}
    const body=new FormData();
    let size=0;
    for(const photo of photos) if(photo.file) {body.set(photo.id,photo.file,"photo.webp");size+=photo.file.size;}
    if(size>4000000){setError("Yeni fotoğrafların toplamı 4 MB üzerinde. Birkaç fotoğrafla kaydedip diğerlerini daha sonra ekleyin.");return;}
    setBusy(true); setError("");
    try {
      const saved = await send({action:"save",id:p?.id,revision:p?.revision,name:form.get("name"),nameEn:form.get("nameEn"),
        description:form.get("description"),price, currency:form.get("currency"), note:form.get("note"),
        confirmed:form.has("confirmed"),quantity:form.get("quantity")===""?null:Number(form.get("quantity")),
        featured:form.has("featured"),closed:form.has("closed"),tags:[main,...tags.filter(tag=>tag!==main)],
        photos:photos.map(i=>i.id)},body);
      router.replace("/admin/urunler?saved=1"+(!saved.isActive?"&durum=archive":""));
      router.refresh();
    } catch(e) {setError(errorText(e));setBusy(false);}
  }

  return <form onSubmit={save}>
    <fieldset disabled={busy} className="grid min-w-0 gap-5 xl:grid-cols-[1.2fr_1fr]">
      <div className="space-y-5 rounded-3xl bg-white p-5 text-sm font-semibold sm:p-7">
        <label className="block">Ürün adı<input required minLength={2} maxLength={125} name="name" className={field} defaultValue={p?.name} placeholder="Örn. Pembe gül buketi"/></label>
        <label className="block">İngilizce ad (isteğe bağlı)<input name="nameEn" className={field} defaultValue={p?.nameEn} maxLength={125}/></label>
        <div className="grid gap-3 sm:grid-cols-3">
          <label>Fiyat<PriceInput onChange={event => { const box = event.currentTarget.form?.elements.namedItem("confirmed"); if (box instanceof HTMLInputElement) box.checked = false; }} name="price" className={field} amount={p?.basePrice ? Math.round(p.basePrice*100) : null}/></label>
          <label>Para birimi<select name="currency" className={field} defaultValue={p?.currency ?? "TRY"} onChange={event => { const box = event.currentTarget.form?.elements.namedItem("confirmed"); if (box instanceof HTMLInputElement) box.checked = false; }}>{currencies.map(c=><option key={c} value={c}>{currencyLabels[c]}</option>)}</select></label>
          <label>Stok adedi<input type="number" min="0" step="1" max="999999" placeholder="Sınırsız" name="quantity" className={field} defaultValue={p?.stockTracking ? p.stockQuantity : ""}/></label>
        </div>
        <p className="text-xs font-normal leading-5 text-stone-600">Fiyatı ,00 bırakırsanız ürün “Fiyat Sor” olarak görünür. Stok adedini boş bırakırsanız adet takibi yapılmaz. Sıfır yazarsanız sipariş kapanır. WhatsApp siparişlerinden sonra adedi buradan güncelleyin.</p>
        <div className="grid gap-3 rounded-2xl bg-[#f2f6f0] p-4">
          <label><input type="checkbox" name="closed" defaultChecked={p?.stockClosed}/> Stok kapalı</label>
          <label><input type="checkbox" name="featured" defaultChecked={p?.isFeatured}/> Ana sayfada öne çıkar</label>
          <label><input type="checkbox" name="confirmed" defaultChecked={!!p && salePrice(p) !== null}/> Bu tutarı satış fiyatı olarak onaylıyorum (onaysız tutarlar yalnızca panelde görünür)</label>
        </div>
        <label className="block">Ana kategori<select value={main} onChange={e=>setMain(e.target.value)} className={field}>{types.map(c=><option key={c.id} value={c.slug}>{c.name}</option>)}</select></label>
        <details><summary className="cursor-pointer">Ek kategoriler ve özel günler ({tags.filter(t=>t!==main).length})</summary>
          <div className="mt-4 grid gap-3 font-normal sm:grid-cols-2">{categories.filter(c=>c.slug!==main).map(c=><label key={c.id}>
            <input type="checkbox" checked={tags.includes(c.slug)} onChange={e=>setTags(e.target.checked?[...tags,c.slug]:tags.filter(t=>t!==c.slug))}/> {c.name}
          </label>)}</div>
        </details>
        <label className="block">Açıklama<textarea name="description" maxLength={1500} className={field} rows={4} defaultValue={p?.description}/></label>
        <label className="block">Ek bilgi (isteğe bağlı)<textarea name="note" maxLength={500} className={field} rows={2} defaultValue={p?.note} placeholder="Örn. Bu ürün en az 1 gün önceden sipariş edilmelidir."/><span className="mt-1 block text-xs font-normal text-stone-600">Ürün sayfasında açıklamanın altında görünür.</span></label>
      </div>
      <div className="rounded-3xl bg-white p-5 sm:p-7">
        <h2 className="font-noto-serif text-xl font-bold">Fotoğraflar · {photos.length}/6</h2>
        <label className="my-5 block cursor-pointer rounded-2xl border-2 border-dashed border-[#9bb9a8] bg-[#f6faf5] p-5 text-center text-sm font-bold text-[#22573c] focus-within:ring-2">
          + Fotoğraf seç
          <input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={e=>{const files=Array.from(e.target.files ?? []);e.target.value="";void add(files);}}/>
          <span className="mt-1 block text-xs font-normal">JPG, PNG veya WebP · En fazla 20 MB / dosya</span>
        </label>
        <div className="grid grid-cols-2 gap-3">{photos.map((photo,i)=><div key={photo.id} className="overflow-hidden rounded-2xl border border-stone-200">
          <Image unoptimized src={photo.url} alt={"Fotoğraf "+(i+1)} width={240} height={264} className="aspect-[10/11] w-full object-cover"/>
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 text-xs font-bold">
            {i===0?<span className="text-green-800">Kapak</span>:<button type="button" className="underline" onClick={()=>setPhotos([photo,...photos.filter(x=>x.id!==photo.id)])}>Kapak yap</button>}
            <button type="button" className="text-red-800" onClick={()=>setPhotos(photos.filter(x=>x.id!==photo.id))}>Kaldır</button>
          </div>
        </div>)}</div>
        <p className="mt-5 text-xs leading-5 text-stone-500">Çıkardığınız fotoğraflar kaydettiğinizde kaldırılır. Bir üründe en az bir fotoğraf olmalı.</p>
        {p&&!p.isActive && <p className="mt-4 text-sm text-amber-800">Bu ürün arşivde. Düzenledikten sonra arşivden geri yükleyebilirsiniz.</p>}
      </div>
    </fieldset>
    <div className="sticky bottom-3 mt-5 flex flex-wrap items-center justify-end gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-lg">
      {error && <p role="alert" className="flex-1 text-sm font-semibold text-red-800">{error}</p>}
      <Link href="/admin/urunler" className={button}>Vazgeç</Link>
      <button disabled={busy} type="submit" className={primary}>{busy?"İşleniyor…":"Kaydet"}</button>
    </div>
  </form>;
}
