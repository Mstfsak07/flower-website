"use client";

import Link from "next/link";
import { useAuth } from "@/components/providers/auth-provider";
import type { Locale } from "@/lib/locale";

export function HomeAccountLink({ locale }: { locale: Locale }) {
  const { user } = useAuth();
  const tr = locale === "tr";
  return (
    <Link className="hidden rounded-full border border-[#d9c7bd] bg-white px-4 py-2.5 text-xs font-extrabold text-[#7d211d] md:inline-flex" href={user ? "/hesabim" : "/giris"}>{user ? (tr ? "Hesabım" : "Account") : (tr ? "Giriş / Kayıt" : "Sign in / Register")}</Link>
  );
}
