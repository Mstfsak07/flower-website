import type { Metadata } from "next";
import { LoginPage } from "@/components/botanical/commerce-pages";
import { getLocale } from "@/lib/i18n";

export const metadata: Metadata = { title: "Kayıt Ol | Riva Çiçekçilik", robots: {index:false} };

export default async function RegisterPage() {
  return <LoginPage locale={await getLocale()} initialRegister />;
}
