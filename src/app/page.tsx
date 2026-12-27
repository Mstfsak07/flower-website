import { deliveryNotice } from "@/lib/delivery-notice";
import { deliveryHeadline } from "@/lib/delivery";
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
  const [locale, {data, delivery}, items] = await Promise.all([getLocale(), readBusiness(), storefront()]);
  return <StitchHome phone={data.phone} address={data.address} delivery={(delivery && deliveryHeadline(delivery,locale)) || deliveryNotice(data,locale)} items={items} locale={locale} />;
}
