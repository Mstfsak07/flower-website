import { redirect, notFound } from "next/navigation";
import { AdminShell } from "./admin-shell";
import { FlowerEditor, Inventory } from "./flower-manager";
import { readCurrentAdminUser } from "@/lib/admin-guard";
import { readCatalog } from "@/lib/live-flowers";

export async function AdminCatalogPage({mode,id}: {mode:"list"|"new"|"edit";id?:string}) {
  const user = await readCurrentAdminUser();
  if (!user) redirect("/giris?redirect=/admin");
  const {items,writable} = await readCatalog();
  const product = items.find(item=>item.id===id);
  if (mode==="edit" && !product) notFound();
  return <AdminShell initialUser={user} currentPath={mode==="new"?"/admin/urunler/yeni":"/admin/urunler"}
    title={mode==="list"?"Ürünler":mode==="new"?"Yeni ürün":"Ürünü düzenle"}
    description={mode==="list"?"Stokta olmayan ürünler mağazada görünür. Arşivlenen ürünler mağazadan kaldırılır.":"İlk fotoğraf kapak görselidir. Kaydettiğiniz değişiklikler mağazaya yansır."}>
    {!writable && <p role="alert" className="rounded-xl bg-amber-100 p-4">Veritabanına erişilemiyor. Kalıcı kayıt yapılana kadar düzenleme kapalı.</p>}
    {mode==="list" ? <Inventory items={items} writable={writable}/> : writable ? <FlowerEditor key={product?.id ?? "new"} product={product}/> : null}
  </AdminShell>;
}
