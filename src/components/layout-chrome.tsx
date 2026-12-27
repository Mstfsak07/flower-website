"use client";

import { usePathname } from "next/navigation";

import { BotanicalHeader as SiteHeader, BotanicalFooter as SiteFooter } from "@/components/botanical/site-shell";
import { WhatsAppOrder } from "./whatsapp-order";
import { LanguageSwitcher } from "@/components/language-switcher";
import type { Locale } from "@/lib/locale";

type LayoutChromeProps = {
  currentLocale: Locale;
  area?: "header" | "footer" | "language";
  languageLabel?: string;
  phone?:string;
};

export function LayoutChrome({ currentLocale, area = "header", phone, languageLabel }: LayoutChromeProps) {
  const pathname = usePathname();
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return null;
  const order = pathname.startsWith("/urun/") ? null : <WhatsAppOrder key={pathname+currentLocale} path={pathname} locale={currentLocale}/>;
  const hideChrome = pathname === "/";

  if (hideChrome) {
    return area === 'language' ? order : null;
  }

  if (area === "language") {
    return (
      <>{order}<div className="fixed right-3 top-24 z-[70] max-sm:top-[18px] max-[359px]:origin-right max-[359px]:scale-75 lg:bottom-6 lg:left-6 lg:right-auto lg:top-auto">
        <LanguageSwitcher currentLocale={currentLocale} label={languageLabel ?? "Dil"} />
      </div></>
    );
  }

  return area === "header" ? (
    <SiteHeader currentLocale={currentLocale} />
  ) : (
    <SiteFooter phone={phone} currentLocale={currentLocale} />
  );
}
