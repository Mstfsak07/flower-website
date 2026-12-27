"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, MapPin, Package, UserRound } from "lucide-react";

import { useAuth } from "@/components/providers/auth-provider";
import type { Locale } from "@/lib/locale";

const links = [
  { href: "/hesabim", tr: "Hesabım", en: "Account", icon: UserRound },
  { href: "/hesabim/siparisler", tr: "Siparişlerim", en: "My orders", icon: Package },
  { href: "/hesabim/adresler", tr: "Adreslerim", en: "My addresses", icon: MapPin },
];

const item = "flex min-h-11 items-center gap-2.5 whitespace-nowrap rounded-full px-4 text-sm font-bold transition";

export function AccountSidebar({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const { logout } = useAuth();
  const tr = locale === "tr";

  return (
    <nav aria-label={tr ? "Hesap menüsü" : "Account menu"} className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap lg:sticky lg:top-28 lg:flex-col">
      {links.map(({ href, icon: Icon, ...label }) => {
        const active = pathname === href;
        return (
          <Link aria-current={active ? "page" : undefined} className={`${item} ${active ? "bg-[#aa2e28] text-white" : "text-[#59413e] hover:bg-[#f1ebe4]"}`} href={href} key={href}>
            <Icon aria-hidden className="size-4 shrink-0" />{label[locale]}
          </Link>
        );
      })}
      <button className={`${item} text-[#8f2721] hover:bg-[#f6e9e5]`} onClick={() => logout()} type="button">
        <LogOut aria-hidden className="size-4 shrink-0" />{tr ? "Çıkış yap" : "Sign out"}
      </button>
    </nav>
  );
}
