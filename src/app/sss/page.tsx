import { pageMetadata } from "@/lib/page-metadata";
export const metadata = pageMetadata("/sss", "Çiçek Siparişi Hakkında Sık Sorulan Sorular",
  "Çiçek seçimi, WhatsApp üzerinden kart notu iletme ve Antalya’da teslimat planlamasıyla ilgili sorularınıza yanıt bulun.");
import { deliveryNotice } from "@/lib/delivery-notice";
import { readBusiness } from "@/lib/read-business";
import { FaqPage } from "@/components/botanical/content-pages";
import { getLocale } from "@/lib/i18n";
export default async function Faq(){ const locale = await getLocale(); return <FaqPage locale={locale} delivery={deliveryNotice((await readBusiness(locale)).data,locale)}/>; }
