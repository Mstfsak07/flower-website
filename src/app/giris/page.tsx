import type { Metadata } from "next";
import { LoginPage } from "@/components/botanical/commerce-pages";
import { getLocale } from "@/lib/i18n";
export const metadata: Metadata = { title: "Giriş Yap | Riva Çiçekçilik", robots: {index:false} };

export default async function AuthPage(){ return <LoginPage locale={await getLocale()}/>; }
