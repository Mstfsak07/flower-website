import { expect, it } from "vitest";
import { businessSchema,defaults,missingFields } from "./business";
it("marks unknown seller fields and rejects raw tokens or unrelated settings",()=>{
  expect(missingFields(defaults)).toContain("Vergi numarası");
  expect(businessSchema.safeParse(defaults).success).toBe(true);
  for (const input of [{taxOffice:"{{tax_office}}"},{whatsapp:"changed"},{websiteUrl:"http://example.org"}]) {
    expect(businessSchema.safeParse(input).success).toBe(false);
  }
});
