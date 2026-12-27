import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";

import { ProfileEditor } from "@/components/profile-editor";
import { readAuthSession, refreshSessionUser } from "@/lib/auth-server";
import { getLocale } from "@/lib/i18n";
import { getAccountProfileRepo } from "@/lib/repositories/account-repository";

export const dynamic = "force-dynamic";

const collections = [
  { href: "/kategori/gul-buketleri", src: "/riva-catalog/hd/vbt1798.png", tr: "Gül buketleri", en: "Rose bouquets", position: "object-center" },
  { href: "/kategori/orkideler", src: "/riva-catalog/hd/at6343.png", tr: "Orkideler", en: "Orchids", position: "object-top" },
];

export default async function AccountPage() {
  const session = await readAuthSession();
  const currentUser = await refreshSessionUser(session?.user ?? null);

  if (!currentUser?.email) {
    redirect("/giris?redirect=/hesabim");
  }

  const locale = await getLocale();
  const tr = locale === "tr";
  const displayName =
    currentUser.name.trim() ||
    currentUser.email
      .split("@")[0]
      .split(/[._-]+/)
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ");

  const profile = currentUser.id ? await getAccountProfileRepo(currentUser.id) : null;
  const memberSince = profile?.createdAt
    ? new Intl.DateTimeFormat(tr ? "tr-TR" : "en-US", { day: "numeric", month: "long", year: "numeric" }).format(new Date(profile.createdAt))
    : null;

  return (
    <div className="space-y-10">
      <header>
        <p className="text-xs font-bold uppercase tracking-[.2em] text-[#a52d26]">{tr ? "Hesabım" : "Account"}</p>
        <h1 className="mt-3 break-words font-noto-serif text-4xl font-bold md:text-5xl">{tr ? "Merhaba" : "Hello"}, {displayName}</h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-[#6e6761]">
          {tr ? "Profil bilgilerinizi, siparişlerinizi ve teslimat adreslerinizi buradan yönetebilirsiniz." : "Manage your profile, orders and delivery addresses here."}
          {memberSince ? <> {tr ? "Üyelik tarihi" : "Member since"}: {memberSince}.</> : null}
        </p>
        {currentUser.role === "ADMIN" ? <Link className="mt-4 inline-flex min-h-11 items-center rounded-full bg-[#315944] px-5 text-sm font-bold text-white transition hover:bg-[#254936]" href="/admin">{tr ? "Yönetim paneli" : "Admin panel"}</Link> : null}
      </header>

      <ProfileEditor
        initialData={{
          name: displayName,
          email: currentUser.email,
          birthDate: profile?.birthDate ?? currentUser.birthDate ?? "",
          phone: profile?.phone ?? currentUser.phone ?? "",
        }}
        locale={locale}
      />

      <section aria-label={tr ? "Koleksiyonlar" : "Collections"} className="grid gap-5 sm:grid-cols-2">
        {collections.map((item) => (
          <Link className="group relative block aspect-[16/10] overflow-hidden rounded-[28px]" href={item.href} key={item.href}>
            <Image alt="" className={`object-cover ${item.position} transition duration-500 motion-safe:group-hover:scale-[1.03]`} fill quality={90} sizes="(max-width: 639px) 100vw, 470px" src={item.src} />
            <span className="absolute bottom-4 left-4 rounded-full bg-[#fffdfa]/95 px-5 py-2.5 font-noto-serif text-base font-bold text-[#7d211d]">{item[locale]}</span>
          </Link>
        ))}
      </section>
    </div>
  );
}
