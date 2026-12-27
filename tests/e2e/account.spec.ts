import { expect, test } from "@playwright/test";

test("customer can manage the account, save an address and sign out", async ({ page, request }, info) => {
  const email = `account-${Date.now()}@example.org`;
  const password = "Cicek2026a";
  const origin = info.project.use.baseURL!;
  const created = await page.request.post("/api/auth/register", {
    data: { name: "Yerel Müşteri", email, password, confirmPassword: password },
    headers: { origin },
  });
  expect(created.ok()).toBe(true);

  await page.goto("/hesabim");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Merhaba, Yerel Müşteri");
  await expect(page.locator("main")).not.toContainText(/Account Management|Membership|Security|Premium Member/);
  await page.getByLabel("Ad Soyad").fill("Yerel Müşteri Yeni");
  await page.getByRole("button", { name: "Bilgileri güncelle" }).click();
  await expect(page.getByText("Bilgileriniz güncellendi.")).toBeVisible();

  const menu = page.getByRole("navigation", { name: "Hesap menüsü" });
  await menu.getByRole("link", { name: "Siparişlerim" }).click();
  await expect(page.getByRole("heading", { name: "Siparişlerim" })).toBeVisible();

  await menu.getByRole("link", { name: "Adreslerim" }).click();
  await page.getByRole("button", { name: "Yeni adres ekle" }).click();
  await page.getByLabel("Adres başlığı").fill("Ev");
  await page.getByLabel("Ad Soyad").fill("Yerel Müşteri");
  await page.getByLabel("Telefon").fill("05310000000");
  await page.getByLabel("İl", { exact: true }).fill("Antalya");
  await page.getByLabel("İlçe").fill("Kepez");
  await page.getByLabel("Mahalle").fill("Test Mahallesi");
  await page.getByLabel("Açık adres").fill("Test Sokak No 1");
  await page.getByRole("button", { name: "Adresi kaydet" }).click();
  await expect(page.getByRole("heading", { name: "Ev", exact: true })).toBeVisible();

  for (const path of ["/hesabim", "/hesabim/siparisler", "/hesabim/adresler"]) {
    await page.goto(path);
    for (const width of [320, 390, 768, 1024, 1366, 1920]) {
      await page.setViewportSize({ width, height: 844 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${path} ${width}`).toBeLessThanOrEqual(0);
    }
  }

  await menu.getByRole("button", { name: "Çıkış yap" }).click();
  await page.waitForURL("**/giris");
  await page.goto("/hesabim");
  await expect(page).toHaveURL(/\/giris/);
  expect((await request.get("/api/account/addresses")).status()).toBe(401);
});
