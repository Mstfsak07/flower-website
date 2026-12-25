import type { Metadata } from "next";
import { CheckoutPage } from "@/components/botanical/commerce-pages";
import { getLocale } from "@/lib/i18n";
export const metadata: Metadata = { title: "Sepet | Riva Çiçekçilik", robots: {index:false} };

export default async function CartPage(){ return <CheckoutPage locale={await getLocale()}/>; }
