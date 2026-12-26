import { pageMetadata } from "@/lib/page-metadata";
export const metadata = pageMetadata("/iletisim", "İletişim ve Antalya Atölyesi",
  "Çiçek siparişi, teslimat bölgesi veya özel tasarım talepleriniz için Antalya Kepez’deki Riva Çiçekçilik’e ulaşın.");
import { readBusiness } from "@/lib/read-business";
import { ContactPage } from "@/components/botanical/content-pages";
import { getLocale } from "@/lib/i18n";
export default async function Contact(){ return <ContactPage info={(await readBusiness()).data} locale={await getLocale()}/>; }
