import { storefront } from "@/lib/live-flowers";
import { ArrangementsPage } from "@/components/botanical/catalog";
import { getLocale } from "@/lib/i18n";
export default async function ArrangementsLandingPage(){ return <ArrangementsPage products={await storefront()} locale={await getLocale()}/>; }
