import { expect, test } from "@playwright/test";

test("catalog search, filter and enquiry without cart",async ({page})=>{
  await page.goto("/magaza");
  await expect(page.locator('a[href="/sepet"]')).toHaveCount(0);
  const search = page.getByRole("searchbox");
  await search.fill("RV-VBT1445");
  const cards = page.locator("article");
  await expect(cards).toHaveCount(1);
  const ask = cards.getByText("Fiyat Sor",{exact:true});
  const link = new URL((await ask.getAttribute("href"))!);
  expect(link.pathname).toBe("/905316442880");
  expect(link.searchParams.get("text")).toContain("RV-VBT1445");
  expect(link.searchParams.get("text")).not.toMatch(/₺|TRY/);
  await search.clear();
  await page.locator("#shop-filters button").nth(1).click();
  await expect(cards.first()).toBeVisible();
  expect(await cards.count()).toBeLessThan(55);
});

test("storefront fits supported widths",async({page})=>{
  test.setTimeout(120000);
  for(const path of ["/","/magaza","/toptan","/giris","/kayit-ol","/siparis-takip","/sss"]){
    await page.goto(path);
    for (const width of [320,360,390,430,768,1024,1366,1920]){
      await page.setViewportSize({width,height:850});
      const overflow = await page.evaluate(async()=>{
        await document.fonts.ready;
        return Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)-innerWidth;
      });
      expect.soft(overflow,path+" at "+width).toBeLessThanOrEqual(1);
    }
  }
});
