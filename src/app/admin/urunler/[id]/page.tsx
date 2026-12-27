import { requireAdminPage } from "@/lib/admin-guard";
import { AdminCatalogPage } from "@/components/admin-catalog-page";

export default async function Page({params}: {params:Promise<{id:string}>}) {
  await requireAdminPage();
  return <AdminCatalogPage mode="edit" id={(await params).id}/>;
}
