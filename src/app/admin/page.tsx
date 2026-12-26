import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import { readCurrentAdminUser } from "@/lib/admin-guard";
import { getAdminOrdersRepo, getAdminUsersRepo } from "@/lib/repositories/admin-repository";
import { readCatalog } from "@/lib/live-flowers";
import { salePrice } from "@/lib/flower-prices";
import { available } from "@/lib/flower-stock";
import { getCategoriesByGroup, getProductsByCategory } from "@/lib/data";

export default async function AdminPage() {
  const user = await readCurrentAdminUser();
  if (!user) redirect("/giris?redirect=/admin");
  const [{items,writable},orderRows,userRows] = await Promise.all([
    readCatalog(),getAdminOrdersRepo().catch(()=>null),getAdminUsersRepo().catch(()=>null),
  ]);
  const orders = writable ? orderRows : null;
  const users = writable ? userRows : null;
  const published = items.filter(p=>p.isActive);
  const low = published.filter(p=>available(p) && p.stockTracking && p.stockQuantity<=5);
  const closed = published.filter(p=>!available(p));
  const missing = published.filter(p=>salePrice(p) === null);
  const categories = getCategoriesByGroup("type").map(c=>({...c,count:getProductsByCategory(c.slug,published).length}))
    .sort((a,b)=>b.count-a.count).slice(0,6);
  const stats = [
    ["Yayında",published.length,"active"],["Stok kapalı",closed.length,"closed"],
    ["Azalan stok",low.length,"low"],["Fiyat onayı bekleyen",missing.length,"missing"],
    ["Arşiv",items.length-published.length,"archive"],
  ] as const;
  const open = orders?.filter(o=>["PENDING","PAID","PREPARING","OUT_FOR_DELIVERY"].includes(o.status));
  const total = orders?.filter(o=>o.paymentStatus==="PAID" && !["CANCELLED","REFUNDED"].includes(o.status))
    .reduce((sum,o)=>sum+Number(o.grandTotal),0);
  return <AdminShell initialUser={user} currentPath="/admin" title="Genel bakış" description="Mağazanızdaki ürünleri, stok durumunu ve siparişleri takip edin.">
    {!writable && <p role="alert" className="rounded-xl bg-amber-100 p-4">Katalog veritabanına erişilemiyor. Başlangıç listesi gösteriliyor.</p>}
    <div className="flex flex-wrap gap-3 text-sm font-bold">
      <Link href="/admin/urunler/yeni" className="rounded-full bg-[#a63129] px-5 py-3 text-white">+ Ürün ekle</Link>
      <Link href="/admin/urunler" className="rounded-full border border-stone-300 bg-white px-5 py-3">Stokları yönet</Link>
    </div>
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
      {stats.map(([label,n,key])=><Link key={key} href={"/admin/urunler?durum="+key} className="rounded-2xl border border-black/5 bg-white p-5 hover:border-emerald-700">
        <span className="text-sm text-stone-600">{label}</span><strong className="mt-2 block text-3xl tabular-nums">{n}</strong>
      </Link>)}
    </div>
    <div className="grid gap-5 xl:grid-cols-2">
      <section className="rounded-3xl bg-white p-6"><h2 className="font-noto-serif text-xl font-bold">Stok takibi</h2>
        <p className="mb-3 mt-1 text-xs text-stone-500">Kapalı ürünler ve son 5 adedi kalanlar</p>
        {![...closed,...low].length && <p className="my-6 rounded-xl bg-emerald-50 p-4 text-sm">Stok uyarısı yok.</p>}
        {[...closed,...low].slice(0,6).map(p=><Link key={p.id} href={"/admin/urunler/"+p.id} className="flex justify-between gap-4 border-b border-stone-100 py-3 text-sm">
          <span>{p.name}</span><b className="shrink-0 text-[#a63129]">{available(p)? p.stockQuantity+" adet":"Kapalı"}</b>
        </Link>)}
        <Link href="/admin/urunler" className="mt-4 inline-block text-sm font-bold text-green-900">Tüm ürünler →</Link>
      </section>
      <section className="rounded-3xl bg-white p-6"><h2 className="font-noto-serif text-xl font-bold">Kategori dağılımı</h2>
        {categories.map(c=><div key={c.slug} className="mt-4">
          <div className="mb-1 flex justify-between text-sm"><span>{c.name}</span><b>{c.count}</b></div>
          <div className="h-2 rounded bg-stone-100"><div className="h-full rounded bg-[#397359]" style={{width:(c.count/Math.max(published.length,1)*100)+"%"}}/></div>
        </div>)}
      </section>
    </div>
    <section className="rounded-3xl bg-[#174534] p-6 text-white">
      <h2 className="font-noto-serif text-xl font-bold">Site siparişleri</h2>
      <p className="mt-1 text-xs text-emerald-100">WhatsApp görüşmeleri otomatik olarak siparişlere eklenmez.</p>
      <div className="mt-5 grid grid-cols-2 gap-5 md:grid-cols-4">
        {[
          ["Sipariş",orders?.length,"siparisler"],["Açık sipariş",open?.length,"siparisler"],["Kullanıcı",users?.length,"kullanicilar"],
          ["Tahsilat",total?.toLocaleString("tr-TR",{style:"currency",currency:"TRY"}),"siparisler"],
        ].map(([label,value,href])=><Link key={label} href={"/admin/"+href} className="text-sm">{label}<strong className="mt-1 block text-xl">{value ?? "—"}</strong></Link>)}
      </div>
    </section>
  </AdminShell>;
}
