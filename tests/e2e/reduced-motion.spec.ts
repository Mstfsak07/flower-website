import { expect, test } from "@playwright/test";

test("keyboard navigation and slider controls work with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion:"reduce" });
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.locator('a[href="#main-content"]')).toBeFocused();
  const cta = page.getByRole("link",{name:"WhatsApp ile Hızlı Sipariş"});
  await expect(cta).toHaveCSS("background-color","rgb(40, 87, 62)");
  const next = page.getByRole("button",{name:"Sonraki slayt"});
  await next.focus();
  await next.press("Enter");
  await expect(page.getByRole("button",{name:/Slayt 2/})).toHaveAttribute("aria-pressed","true");
});
