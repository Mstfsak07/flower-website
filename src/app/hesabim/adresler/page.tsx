import { redirect } from "next/navigation";

import { readAuthSession } from "@/lib/auth-server";
import { getLocale } from "@/lib/i18n";
import { getAccountAddressesRepo } from "@/lib/repositories/account-repository";
import { AddressManager } from "@/components/address-manager";

export default async function AccountAddressesPage() {
  const session = await readAuthSession();

  if (!session?.user) {
    redirect("/giris?redirect=/hesabim/adresler");
  }

  const addresses = session.user.id
    ? await getAccountAddressesRepo(session.user.id)
    : [];

  const locale = await getLocale();
  const tr = locale === "tr";

  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[.2em] text-[#a52d26]">{tr ? "Hesabım" : "Account"}</p>
      <h1 className="mt-3 font-noto-serif text-4xl font-bold">{tr ? "Adreslerim" : "My addresses"}</h1>
      <p className="mb-8 mt-4 max-w-2xl text-sm leading-7 text-[#6e6761]">{tr ? "Teslimat adreslerinizi kaydedin ve varsayılan adresinizi seçin." : "Save your delivery addresses and choose a default."}</p>
      <AddressManager initialAddresses={addresses} locale={locale} />
    </div>
  );
}
