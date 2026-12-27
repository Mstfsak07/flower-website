import { z } from "zod";
import { siteConfig } from "./site-config";

export const businessKey = "riva:business";
export const fields = {
  companyName:"Ticari unvan", address:"İşletme adresi", phone:"İletişim telefonu",
  email:"E-posta", refundEmail:"İade e-postası", taxOffice:"Vergi dairesi",
  taxNumber:"Vergi numarası", mersisNo:"MERSİS numarası", kepAddress:"KEP adresi",
  websiteUrl:"Web sitesi", productType:"Ürün türü", returnAddress:"İade adresi",
  deliveryArea:"Teslimat bölgesi", deliveryTime:"Teslimat süresi ve saatleri",
  deliveryFee:"Teslimat ücreti ve koşulları",
};
/** Managed on the delivery page. Kept here because legal pages list them with the business details. */
export const deliveryFields: (keyof typeof fields)[] = ["deliveryArea","deliveryTime","deliveryFee"];
export type Business = Record<keyof typeof fields, string>;
export const keys = Object.keys(fields) as (keyof Business)[];
export const defaults = Object.fromEntries(keys.map(key => [
  key, key in siteConfig ? siteConfig[key as keyof typeof siteConfig] : "",
])) as Business;
const value = z.string().trim().max(400).regex(/^[^{}]*$/);
export const businessSchema = z.strictObject({
  ...Object.fromEntries(keys.map(key => [key,value])) as Record<keyof Business,typeof value>,
  email: z.union([z.email(),z.literal("")]),
  refundEmail: z.union([z.email(),z.literal("")]),
  kepAddress: z.union([z.email(),z.literal("")]),
  websiteUrl: z.union([z.url({protocol:/^https$/}),z.literal("")]),
}).partial();
export function missingFields(data: Business) {
  return keys.filter(key => !data[key].trim()).map(key => fields[key]);
}
