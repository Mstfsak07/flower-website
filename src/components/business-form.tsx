"use client";
import { useState } from "react";
import { businessSchema, deliveryFields, fields, keys, type Business } from "@/lib/business";

const ownKeys = keys.filter(key=>!deliveryFields.includes(key));

export function BusinessForm({initial,writable}:{initial:Business;writable:boolean}) {
  const [data,setData] = useState(initial);
  const [message,setMessage] = useState("");
  const [saving,setSaving] = useState(false);
  const missing = ownKeys.filter(key=>!data[key].trim()).map(key=>fields[key]);
  return <form className="panel grid gap-4 p-6" onSubmit={async event=>{
    event.preventDefault();
    const parsed = businessSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    if (!parsed.success) return setMessage("Geçersiz alanlar — " + parsed.error.issues.map(issue=>fields[issue.path[0] as keyof Business]).join(", "));
    setSaving(true);
    try {
      const result = await fetch("/api/admin/settings",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(parsed.data)});
      if (!result.ok || !(await result.json()).ok) throw Error();
      setData({...data,...parsed.data});
      setMessage("Bilgiler kaydedildi.");
    } catch { setMessage("Bilgiler kaydedilemedi. Sayfayı yenileyip tekrar deneyin."); }
    finally { setSaving(false); }
  }}>
    <h2 className="font-serif text-3xl">İşletme bilgileri</h2>
    {!writable && <p role="alert">Kayıt sistemi kullanılamıyor.</p>}
    {missing.length > 0 && <p role="alert" className="rounded-xl bg-amber-100 p-4">Eksik bilgiler — {missing.join(", ")}. Yayından önce zorunlu alanları ve hukuki metinleri doğrulayın.</p>}
    <fieldset disabled={!writable || saving} className="grid gap-3">
      {ownKeys.map(key=><label key={key}>{fields[key]}
        <input className="block w-full rounded-xl border p-3" name={key} defaultValue={data[key]} maxLength={400}/>
      </label>)}
      <button className="rounded-full bg-[#28573e] p-3 text-white">Kaydet</button>
    </fieldset>
    <p role="status">{message}</p>
  </form>;
}
