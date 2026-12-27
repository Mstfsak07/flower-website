"use client";

import Link from "next/link";

import { useAuth } from "@/components/providers/auth-provider";
import { cn } from "@/lib/utils";
import type { AuthUser } from "@/lib/types";

const mainLinks = [
  ["/admin", "Genel bakış"],
  ["/admin/siparisler", "Siparişler"],
  ["/admin/iade-talepleri", "İade Talepleri"],
  ["/admin/urunler", "Ürünler"],
  ["/admin/urunler/yeni", "Ürün Ekle"],
  ["/admin/kuponlar", "Kuponlar"],
  ["/admin/kullanicilar", "Kullanıcılar"],
  ["/admin/teslimat", "Teslimat"],
  ["/admin/ayarlar", "Ayarlar"],
  ["/admin/sifre", "Şifre Değiştir"],
] as const;

const wholesaleLinks = [
  ["/admin/toptan", "Toptan Ürünler"],
  ["/admin/toptan-talepler", "Teklif Talepleri"],
] as const;

export function AdminShell({
  currentPath,
  title,
  description,
  initialUser,
  children,
}: {
  currentPath: string;
  title: string;
  description: string;
  initialUser?: AuthUser | null;
  children: React.ReactNode;
}) {
  const { loading, logout, user } = useAuth();
  const displayUser = loading ? (initialUser ?? null) : (user ?? initialUser ?? null);

  return <div className="min-h-screen bg-[#f6f5f1] text-[#23332b]">
    <header className="border-b border-white/15 bg-[#173d30] text-white">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-5 py-4 lg:px-8">
        <Link href="/admin" className="font-noto-serif text-xl font-semibold">Riva Çiçekçilik</Link>
        <div className="flex items-center gap-4 text-xs font-semibold">
          <span className="hidden text-emerald-100 sm:inline">{displayUser?.name ?? "Yönetici"}</span>
          <Link href="/magaza" className="hover:underline">Mağaza ↗</Link>
          <button type="button" className="rounded-full border border-white/30 px-4 py-2" onClick={()=>void logout()}>Çıkış</button>
        </div>
      </div>
    </header>
    <div className="mx-auto grid max-w-[1440px] gap-5 px-4 pb-20 pt-4 sm:px-6 lg:grid-cols-[205px_minmax(0,1fr)] lg:gap-9 lg:px-8 lg:pt-9">
      <nav aria-label="Yönetim" className="flex gap-1 overflow-x-auto pb-2 lg:sticky lg:top-5 lg:flex-col lg:self-start">
        {[...mainLinks,...wholesaleLinks].map(([href,label])=><Link key={href} href={href} prefetch={false}
          aria-current={currentPath===href ? "page" : undefined}
          className={cn("shrink-0 rounded-xl px-4 py-3 text-sm font-semibold transition", currentPath===href ? "bg-[#184936] text-white":"text-stone-600 hover:bg-white")}>{label}</Link>)}
      </nav>
      <section className="min-w-0 space-y-6">
        <div><h1 className="font-noto-serif text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-stone-600">{description}</p></div>
        {children}
      </section>
    </div>
  </div>;
}
