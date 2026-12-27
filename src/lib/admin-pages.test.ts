import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

it("guards every admin page itself, independent of the layout and proxy", () => {
  const root = "src/app/admin";
  const pages = readdirSync(root, { recursive: true }).map(String).filter((file) => file.endsWith("page.tsx"));
  expect(pages.length).toBeGreaterThan(10);
  for (const page of pages) {
    const source = readFileSync(join(root, page), "utf8");
    expect(/await requireAdminPage\(\)|if \(![\w?.]+\)\s*\{?\s*redirect\(/.test(source), page).toBe(true);
  }
});
