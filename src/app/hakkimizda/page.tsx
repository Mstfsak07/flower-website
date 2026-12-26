import { pageMetadata } from "@/lib/page-metadata";
export const metadata = pageMetadata("/hakkimizda", "Kepez’deki Çiçek Atölyemiz",
  "Riva Çiçekçilik’in Antalya Kepez’deki atölyesini, çiçek seçimimizi ve buketleri nasıl hazırladığımızı keşfedin.");
import { AboutPage } from "@/components/botanical/content-pages";
import { getLocale } from "@/lib/i18n";
export default async function About(){ return <AboutPage locale={await getLocale()}/>; }
