import type { Metadata } from "next";
import { OrderTrackView } from "@/components/order-track-view";
import { getLocale } from "@/lib/i18n";

export const metadata: Metadata = { title: "Sipariş Takibi | Riva Çiçekçilik", robots: {index:false} };

export default async function TrackOrderPage() {
  const locale = await getLocale();
  return <OrderTrackView locale={locale} />;
}
