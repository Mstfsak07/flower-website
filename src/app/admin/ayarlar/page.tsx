import { requireAdminPage } from "@/lib/admin-guard";
import { AdminShell } from "@/components/admin-shell";
import { BusinessForm } from "@/components/business-form";
import { readBusiness } from "@/lib/read-business";
import { visualExperienceConfigs } from "@/lib/data";

export default async function AdminSettingsPage() {
  await requireAdminPage();
  const {data,writable} = await readBusiness();
  return (
    <AdminShell
      currentPath="/admin/ayarlar"
      description="Yasal sayfalarda kullanılacak doğrulanmış bilgileri girin. Teslimat ayarları soldaki Teslimat sayfasındadır."
      title="Site Ayarları"
    >
      <div className="grid gap-6 xl:grid-cols-2">
        <BusinessForm initial={data} writable={writable}/>
        <div className="panel grid gap-4 p-6">
          <h2 className="font-serif text-3xl text-[var(--color-ink)]">Visual Config</h2>
          {visualExperienceConfigs.map((item) => (
            <div className="rounded-[1.25rem] bg-[var(--color-card)] px-4 py-3 text-sm" key={item.id}>
              <div>
                <span className="font-semibold text-[var(--color-ink)]">{item.key}: </span>
                <span className="text-[var(--color-muted)]">{item.value}</span>
              </div>
              {item.description ? (
                <p className="mt-1 text-[var(--color-muted)]">{item.description}</p>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
