import { AdminCatalogPage } from "@/components/admin-catalog-page";

export default async function Page({params}: {params:Promise<{id:string}>}) {
  return <AdminCatalogPage mode="edit" id={(await params).id}/>;
}
