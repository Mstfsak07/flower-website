import { deliveryNotice } from "@/lib/delivery-notice";
import { readBusiness } from "@/lib/read-business";
import { storefront } from "@/lib/live-flowers";
import type { Metadata } from "next";

import { StitchHome } from "@/components/home/stitch-home";
import { getLocale } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Riva Çiçekçilik | Kepez Butik Çiçek Atölyesi",
  description:
    "Antalya Kepez'de taze çiçek, butik aranjman ve teslimat seçenekleri.",
};

export default async function HomePage() {
  const locale = await getLocale();
  const {data} = await readBusiness();
  return <StitchHome phone={data.phone} address={data.address} delivery={deliveryNotice(data,locale)} items={await storefront()} locale={locale} />;
}
