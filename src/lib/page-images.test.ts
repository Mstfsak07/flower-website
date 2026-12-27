import { readFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { expect, it } from "vitest";

const files = [
  "src/app/hesabim/page.tsx",
  "src/app/not-found.tsx",
  "src/components/botanical/commerce-pages.tsx",
  "src/components/botanical/content-pages.tsx",
  "src/components/botanical/wholesale-page.tsx",
  "src/components/home/hero-slides.ts",
  "src/components/home/stitch-home.tsx",
];

it("keeps large page photos sharp enough for high density screens", async () => {
  for (const file of files) {
    const paths = readFileSync(file, "utf8").match(/\/[\w/-]+\.(?:png|jpe?g|webp)(?=")/g) ?? [];
    expect(paths.length, file).toBeGreaterThan(0);
    for (const path of paths) {
      const { width = 0 } = await sharp(join("public", path)).metadata();
      expect(width, `${file} ${path}`).toBeGreaterThanOrEqual(1200);
    }
  }
});
