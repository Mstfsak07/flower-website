import { deliveryNotice } from "@/lib/delivery-notice";
import { readBusiness } from "@/lib/read-business";
import { FaqPage } from "@/components/botanical/content-pages";
import { getLocale } from "@/lib/i18n";
export default async function Faq(){ const locale = await getLocale(); return <FaqPage locale={locale} delivery={deliveryNotice((await readBusiness()).data,locale)}/>; }
