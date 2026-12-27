import { fields, keys, missingFields } from "@/lib/business";
import { readBusiness } from "@/lib/read-business";
import type { Locale } from "@/lib/locale";

const english: typeof fields = {
  companyName:"Registered name", address:"Address", phone:"Phone", email:"Email",
  refundEmail:"Returns email", taxOffice:"Tax office", taxNumber:"Tax number",
  mersisNo:"MERSİS", kepAddress:"KEP", websiteUrl:"Website", productType:"Products",
  returnAddress:"Returns address", deliveryArea:"Delivery area", deliveryTime:"Delivery time",
  deliveryFee:"Delivery fees",
};
export async function BusinessDetails({locale}:{locale:Locale}) {
  const {data} = await readBusiness(locale);
  const tr = locale === "tr";
  return <>
    {missingFields(data).length > 0 && <p className="rounded-2xl bg-amber-50 p-4">
      {tr ? "Bazı işletme bilgileri henüz doğrulanmadı. Sipariş öncesinde lütfen bizimle iletişime geçin." : "Some business details are pending verification. Please contact us before ordering."}
    </p>}
    <dl className="grid gap-3 rounded-2xl bg-[#fff8f3] p-5 text-sm sm:grid-cols-2">
      {keys.map(key=>data[key] && <div key={key} className="min-w-0">
        <dt className="font-semibold text-[#922821]">{(tr ? fields : english)[key]}</dt>
        <dd className="mt-1 wrap-anywhere">{data[key]}</dd>
      </div>)}
    </dl>
  </>;
}
