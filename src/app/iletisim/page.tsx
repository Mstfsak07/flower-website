import { pageMetadata } from "@/lib/page-metadata";
export const metadata = pageMetadata("/iletisim", "İletişim ve Antalya Atölyesi",
  "Çiçek siparişi, teslimat bölgesi veya özel tasarım talepleriniz için Antalya Kepez’deki Riva Çiçekçilik’e ulaşın.");
import { ContactPage } from "@/components/botanical/content-pages";
import { getLocale } from "@/lib/i18n";
export default async function Contact(){ return <ContactPage locale={await getLocale()}/>; }
