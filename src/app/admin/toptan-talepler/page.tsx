import { redirect } from "next/navigation";

import { AdminShell } from "@/components/admin-shell";
import { AdminWholesaleInquiryManager } from "@/components/admin-wholesale-inquiry-manager";
import { readCurrentAdminUser } from "@/lib/admin-guard";
import {
  AdminWholesaleRepositoryError,
  getAdminWholesaleInquiriesDbRepo,
} from "@/lib/repositories/admin-wholesale-repository";

export default async function AdminInquiriesPage() {
  const adminUser = await readCurrentAdminUser();
  if (!adminUser) redirect("/giris?redirect=/admin/toptan-talepler");

  let inquiries;
  let unavailableMessage = "";
  try {
    inquiries = await getAdminWholesaleInquiriesDbRepo();
  } catch (error) {
    if (error instanceof AdminWholesaleRepositoryError) unavailableMessage = error.message;
    else throw error;
  }

  return (
    <AdminShell
      currentPath="/admin/toptan-talepler"
      description="Gelen toptan talepleri, seçilen ürünleri ve teklif durumlarını gerçek kayıtlar üzerinden yönetin."
      initialUser={adminUser}
      title="Toptan Teklif Talepleri"
    >
      {inquiries ? (
        <AdminWholesaleInquiryManager initialInquiries={inquiries} />
      ) : (
        <div className="panel border border-[#e4c6c1] p-6 text-sm leading-7 text-[#8b332d]">
          {unavailableMessage || "Teklif talepleri alınamadı."} Demo talep gösterilmez ve durum değişikliği kaydedilmiş sayılmaz.
        </div>
      )}
    </AdminShell>
  );
}
