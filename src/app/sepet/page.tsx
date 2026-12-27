import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { onlinePaymentEnabled } from "@/lib/payment-flags";
import { StoreProvider } from "@/components/providers/store-provider";
import { CheckoutPage } from "@/components/botanical/commerce-pages";
import { getLocale } from "@/lib/i18n";
export const metadata: Metadata = { title: "Sepet | Riva Çiçekçilik", robots: {index:false} };

export default async function CartPage(){
  if (!onlinePaymentEnabled) redirect("/magaza");
  return <StoreProvider><CheckoutPage locale={await getLocale()}/></StoreProvider>;
}
