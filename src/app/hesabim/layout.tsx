import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AccountSidebar } from "@/components/account-sidebar";
import { readAuthSession, refreshSessionUser } from "@/lib/auth-server";
import { getLocale } from "@/lib/i18n";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Hesabım | Riva Çiçekçilik", robots: { index: false } };

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const session = await readAuthSession();
  const user = await refreshSessionUser(session?.user ?? null);
  if (!user?.email) redirect("/giris?redirect=/hesabim");
  return (
    <div className="mx-auto grid min-h-[65vh] max-w-[1240px] content-start gap-8 px-5 py-10 lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-12 lg:px-8 lg:py-14">
      <div><AccountSidebar locale={await getLocale()} /></div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
