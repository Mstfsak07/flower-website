import { expect, test } from "@playwright/test";
import flowers from "../../src/lib/flowers.json";

test("all catalog detail pages use the original images, codes and enquiry links", async ({ request }) => {
  test.setTimeout(240000);
  const response = await request.get("/api/products");
  expect(response.ok()).toBe(true);
  const products = await response.json() as Array<{sku:string;slug:string;name:string;confirmedPrice?:boolean}>;
  expect(flowers).toHaveLength(55);
  for (const row of flowers) {
    const sku = "RV-" + row.code.toUpperCase();
    const item = products.find(p=>p.sku===sku);
    expect(item?.slug,sku).toBe(row.slug);
    const page = await request.get("/urun/" + row.slug);
    expect(page.status(),sku).toBe(200);
    const html = await page.text();
    expect(html).toContain(sku);
    expect(html).toContain("/riva-catalog/hd/" + row.code + "." + row.ext);
    const href = html.match(/href="(https:\/\/wa.me\/905316442880\?text=[^"]+)"/)?.[1];
    const message = new URL(href!).searchParams.get("text");
    expect(message).toContain(sku);
    expect(message).toContain(item!.name);
    if (!item?.confirmedPrice) {
      expect(message).not.toMatch(/₺|\bTRY\b|\d\s*TL\b/);
      expect(html).toContain("Fiyat Sor");
      expect(html).not.toContain('"offers":');
    }
    await page.dispose();
  }
});
