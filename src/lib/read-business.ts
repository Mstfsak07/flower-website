import "server-only";
import { cache } from "react";
import { prisma } from "./prisma";
import { businessKey, businessSchema, defaults } from "./business";
import { deliveryKey, deliverySchema, deliveryTexts, type Delivery } from "./delivery";
import type { Locale } from "./locale";

export const readBusiness = cache(async (locale: Locale = "tr") => {
  if (process.env.DATABASE_URL) {
    try {
      const records = await prisma.siteSetting.findMany({where:{key:{in:[businessKey,deliveryKey]}}});
      const stored = (key: string) => records.find(record => record.key === key)?.value;
      const business = stored(businessKey);
      const values = business ? businessSchema.parse(JSON.parse(business)) : {};
      const delivery: Delivery | null = stored(deliveryKey) ? deliverySchema.parse(JSON.parse(stored(deliveryKey)!)) : null;
      const texts = delivery && deliveryTexts(delivery, locale);
      return {
        data:{...defaults,...values,...(texts && {deliveryArea:texts.area,deliveryTime:texts.time,deliveryFee:texts.fee})},
        delivery, writable:true,
      };
    } catch {
      console.error("Business settings unavailable");
    }
  }
  return { data:defaults, delivery:null, writable:false };
});
