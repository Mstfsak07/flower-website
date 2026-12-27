import { AdminShell } from "@/components/admin-shell";
import { DeliveryForm } from "@/components/delivery-form";
import { requireAdminPage } from "@/lib/admin-guard";
import { emptyDelivery } from "@/lib/delivery";
import { readBusiness } from "@/lib/read-business";

export default async function AdminDeliveryPage() {
  const adminUser = await requireAdminPage();
  const { delivery, writable } = await readBusiness();
  return (
    <AdminShell currentPath="/admin/teslimat" description="Teslimat bölgelerini, ücretleri ve saatleri buradan yönetin. Kaydettiğiniz bilgiler sitede hemen görünür." initialUser={adminUser} title="Teslimat">
      <DeliveryForm initial={delivery ?? emptyDelivery} writable={writable} />
    </AdminShell>
  );
}
