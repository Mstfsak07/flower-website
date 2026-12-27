import { expect, test } from "@playwright/test";

const product = "/urun/9-kirmizi-gul-buketi";

test("admin saves delivery and product details that customers then see", async ({ page, browser }, info) => {
  const origin = info.project.use.baseURL!;
  const login = await page.request.post("/api/auth/login", { data: { email: "admin@rivacicekantalya.test", password: "Admin123!" } });
  expect(login.ok()).toBe(true);
  const empty = { areas: {}, currency: "TRY", hours: [], customHours: "", note: "" };
  const reset = () => page.request.put("/api/admin/delivery", { data: empty, headers: { origin } });
  expect((await reset()).ok()).toBe(true);

  await page.goto("/admin/ayarlar");
  await expect(page.getByLabel("Teslimat bölgesi")).toHaveCount(0);
  await page.getByRole("link", { name: "Teslimat", exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/teslimat$/);

  await page.getByLabel("Muratpaşa", { exact: true }).check();
  await page.getByRole("button", { name: "Seçimi temizle" }).click();
  await page.getByRole("button", { name: "Teslimatı kaydet" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "en az bir mahalle" })).toBeVisible();
  await page.getByLabel("Muratpaşa mahallelerinde ara").fill("fener");
  await page.getByLabel("Fener", { exact: true }).check();

  const fee = page.getByLabel("Muratpaşa teslimat ücreti");
  await expect(fee).toHaveValue(",00");
  await fee.click();
  await page.keyboard.type("150");
  await expect(fee).toHaveValue("150,00");

  await page.getByLabel("Kepez", { exact: true }).check();
  await page.getByRole("listitem").filter({ hasText: "Kepez" }).first().getByLabel("Ücretsiz").check();
  await page.getByLabel("10:00 – 12:00").check();
  await expect(page.getByLabel("Saat aralığı")).toHaveCount(0);
  await page.getByLabel("Diğer").check();
  await page.getByLabel("Saat aralığı").fill("Pazar 11:15 – 13:45");
  await page.getByLabel("Ek bilgi").fill("Yerel test teslimat notu");
  await page.getByRole("button", { name: "Teslimatı kaydet" }).click();
  await expect(page.getByText("Teslimat bilgileri kaydedildi.")).toBeVisible();

  await page.reload();
  await expect(page.getByLabel("Kepez", { exact: true })).toBeChecked();
  await expect(page.getByLabel("Muratpaşa teslimat ücreti")).toHaveValue("150,00");
  await expect(page.getByLabel("Saat aralığı")).toHaveValue("Pazar 11:15 – 13:45");

  await page.goto("/admin/urunler/yeni");
  await expect(page.getByLabel("Fiyat", { exact: true })).toHaveValue(",00");
  await page.goto("/admin/urunler");
  await page.getByRole("link", { name: "9 Kırmızı Gül Buketi" }).first().click();
  const price = page.getByLabel("Fiyat", { exact: true });
  await expect(price).toHaveValue(/^\d+,\d{2}$/);
  const save = async (values: { price: string; currency: string; approved: boolean; note: string }) => {
    await price.fill(values.price);
    await page.getByLabel("Para birimi").selectOption(values.currency);
    const approval = page.getByLabel(/satış fiyatı olarak onaylıyorum/);
    await expect(approval).not.toBeChecked();
    if (values.approved) await approval.check();
    await page.getByLabel(/^Ek bilgi/).fill(values.note);
    await page.getByRole("button", { name: "Kaydet", exact: true }).click();
    await page.waitForURL("**/admin/urunler?saved=1");
  };
  const original = await price.inputValue();
  await save({ price: "25,50", currency: "EUR", approved: true, note: "Yerel test ürün notu" });

  const visitor = await (await browser.newContext({ baseURL: origin, locale: "tr-TR" })).newPage();
  await visitor.goto(product);
  await expect(visitor.getByText("Yerel test ürün notu")).toBeVisible();
  await expect(visitor.getByText("Yerel test teslimat notu")).toBeVisible();
  await expect(visitor.getByText("€25,50").first()).toBeVisible();
  await expect(visitor.getByText("10:00 – 12:00, Pazar 11:15 – 13:45")).toBeVisible();
  await visitor.getByText("Teslimat bölgeleri (2)").click();
  await expect(visitor.getByText("₺150,00")).toBeVisible();
  await expect(visitor.getByText("Fener")).toBeVisible();
  await visitor.setViewportSize({ width: 320, height: 800 });
  expect(await visitor.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await visitor.goto("/");
  await expect(visitor.getByText("Teslimat bölgelerimiz: Kepez, Muratpaşa")).toBeVisible();
  expect((await visitor.request.put("/api/admin/delivery", { data: empty })).status()).toBe(401);

  await page.goto("/admin/urunler");
  await page.getByRole("link", { name: "9 Kırmızı Gül Buketi" }).first().click();
  await save({ price: original, currency: "TRY", approved: false, note: "" });
  expect((await reset()).ok()).toBe(true);
  for (const width of [320, 390, 768, 1366]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/admin/teslimat");
    await page.getByLabel("Alanya", { exact: true }).check();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), String(width)).toBeLessThanOrEqual(0);
  }
});
