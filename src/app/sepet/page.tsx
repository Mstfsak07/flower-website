import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { onlinePaymentEnabled } from "@/lib/payment-flags";
import { CheckoutPage } from "@/components/botanical/commerce-pages";
import { getLocale } from "@/lib/i18n";
export const metadata: Metadata = { title: "Sepet | Riva Çiçekçilik", robots: {index:false} };

export default async function CartPage(){
  if (!onlinePaymentEnabled) redirect("/magaza");
  return <CheckoutPage locale={await getLocale()}/>; }
