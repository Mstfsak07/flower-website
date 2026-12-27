import { expect, test } from "@playwright/test";

test("homepage carousel preserves drag, navigation and pause controls", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const carousel = page.getByRole("region", { name: "Ana sayfa vitrini" });
  const pause = carousel.getByRole("button", { name: "Otomatik geçişi duraklat" });
  await expect(pause).toBeVisible();
  await expect.poll(async () => {
    const button = carousel.getByRole("button", { name: "Otomatik geçişi başlat" });
    if (await button.isVisible()) return true;
    await pause.click();
    return button.isVisible();
  }).toBe(true);

  const current = carousel.locator('[data-current="true"]');
  const heading = current.getByRole("heading");
  const before = await heading.innerText();
  const area = await heading.boundingBox();
  if (!area) throw new Error("The active slide is not visible");

  await page.mouse.move(area.x + area.width * 0.8, area.y + area.height / 2);
  await page.mouse.down();
  await page.mouse.move(area.x + area.width * 0.2, area.y + area.height / 2, { steps: 6 });
  await page.mouse.up();
  await expect(heading).not.toHaveText(before);
  await expect(carousel.getByRole("button", { name: "Otomatik geçişi başlat" })).toHaveAttribute("aria-pressed", "true");
});
