import { redirect } from "next/navigation";

import { AdminShell } from "@/components/admin-shell";
import { AdminWholesaleProductManager } from "@/components/admin-wholesale-product-manager";
import { readCurrentAdminUser } from "@/lib/admin-guard";
import {
  AdminWholesaleRepositoryError,
  getAdminWholesaleCatalogRepo,
} from "@/lib/repositories/admin-wholesale-repository";
import { adminWholesaleCatalogFilterSchema } from "@/lib/schemas";

type AdminWholesalePageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function AdminWholesalePage({ searchParams }: AdminWholesalePageProps) {
  const [adminUser, rawSearchParams] = await Promise.all([readCurrentAdminUser(), searchParams]);
  if (!adminUser) redirect("/giris?redirect=/admin/toptan");

  const parsedFilters = adminWholesaleCatalogFilterSchema.safeParse({
    q: firstValue(rawSearchParams.q),
    category: firstValue(rawSearchParams.category),
    active: firstValue(rawSearchParams.active),
  });
  const filters = parsedFilters.success ? parsedFilters.data : { q: "", category: "", active: "all" as const };

  let data;
  let unavailableMessage = "";
  try {
    data = await getAdminWholesaleCatalogRepo({
      search: filters.q,
      categorySlug: filters.category,
      active: filters.active,
    });
  } catch (error) {
    if (error instanceof AdminWholesaleRepositoryError) unavailableMessage = error.message;
    else throw error;
  }

  return (
    <AdminShell
      currentPath="/admin/toptan"
      description="Perakende ürünleri kopyalamadan toptan satış ayarlarını ve vitrin durumunu yönetin."
      initialUser={adminUser}
      title="Toptan Satış"
    >
      <form className="panel grid gap-3 p-5 md:grid-cols-[1fr_220px_180px_auto]" method="get">
        <input className="min-h-11 rounded-xl border border-[var(--color-line)] bg-white px-4 text-sm" defaultValue={filters.q} maxLength={100} name="q" placeholder="Ürün adı veya SKU ara" type="search" />
        <select className="min-h-11 rounded-xl border border-[var(--color-line)] bg-white px-3 text-sm" defaultValue={filters.category} disabled={!data} name="category">
          <option value="">Tüm kategoriler</option>
          {data?.categories.map((category) => <option key={category.id} value={category.slug}>{category.name}</option>)}
        </select>
        <select className="min-h-11 rounded-xl border border-[var(--color-line)] bg-white px-3 text-sm" defaultValue={filters.active} name="active">
          <option value="all">Tüm durumlar</option>
          <option value="active">Aktif</option>
          <option value="inactive">Pasif</option>
        </select>
        <button className="rounded-full bg-[var(--color-ink)] px-5 py-2.5 text-sm font-semibold text-white" type="submit">Filtrele</button>
      </form>

      {data ? (
        <AdminWholesaleProductManager initialData={data} />
      ) : (
        <div className="panel border border-[#e4c6c1] p-6 text-sm leading-7 text-[#8b332d]">
          {unavailableMessage || "Toptan satış verileri alınamadı."} Hiçbir işlem kaydedilmiş gibi gösterilmez.
        </div>
      )}
    </AdminShell>
  );
}
