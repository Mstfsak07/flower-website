import { readdirSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";

const root = join(__dirname, "../../src/app/admin");
const pages = readdirSync(root, { recursive: true })
  .map(String)
  .filter((file) => file.endsWith("page.tsx"))
  .map((file) => ("/admin/" + file.replaceAll("\\", "/").replace(/\/?page\.tsx$/, "")).replace(/\/$/, "").replace("[id]", "test"));

test("anonymous visitors receive no admin page output", async ({ request }) => {
  expect(pages.length).toBeGreaterThan(10);
  for (const path of [...pages, "/hesabim", "/hesabim/siparisler", "/hesabim/adresler"]) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status(), path).toBe(307);
    expect(response.headers().location, path).toContain("/giris");
  }
  expect((await request.get("/api/admin/orders")).status()).toBe(401);
});
