import { requireAdminPage } from "@/lib/admin-guard";
import { AdminCatalogPage } from "@/components/admin-catalog-page";

export default async function Page() {
  await requireAdminPage();
  return <AdminCatalogPage mode="list"/>;
}
