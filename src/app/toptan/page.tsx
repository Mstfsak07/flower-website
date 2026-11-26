import { WholesalePage } from "@/components/botanical/wholesale-page";
import { getLocale } from "@/lib/i18n";

export default async function WholesaleRoute() {
  return <WholesalePage locale={await getLocale()} />;
}
