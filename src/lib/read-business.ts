import "server-only";
import { cache } from "react";
import { prisma } from "./prisma";
import { businessKey, businessSchema, defaults } from "./business";

export const readBusiness = cache(async () => {
  if (process.env.DATABASE_URL) {
    try {
      const record = await prisma.siteSetting.findUnique({where:{key:businessKey}});
      const values = record ? businessSchema.parse(JSON.parse(record.value)) : {};
      return { data:{...defaults,...values}, writable:true };
    } catch {
      console.error("Business settings unavailable");
    }
  }
  return { data:defaults, writable:false };
});
