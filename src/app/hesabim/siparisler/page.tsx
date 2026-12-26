import { redirect } from "next/navigation";
import { OrdersPage } from "@/components/botanical/commerce-pages";
import { readCurrentAuthUser } from "@/lib/auth-server";
import { getLocale } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";

export default async function AccountOrdersPage() {
  const user = await readCurrentAuthUser();
  if (!user) redirect("/giris?redirect=/hesabim/siparisler");
  const rows = user.id && process.env.DATABASE_URL ? await prisma.order.findMany({
    where:{userId:user.id},
    orderBy:{createdAt:"desc"},
    select:{
      id:true,orderNumber:true,status:true,grandTotal:true,createdAt:true,
      items:{select:{productName:true},take:1},
    },
  }).catch(()=>null) : null;
  const orders = rows?.map(row=>({...row,createdAt:row.createdAt.toISOString(),grandTotal:Number(row.grandTotal)}));
  return <OrdersPage locale={await getLocale()} orders={orders}/>;
}
