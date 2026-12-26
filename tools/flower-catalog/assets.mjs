import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const rows = JSON.parse(await readFile(new URL("./sources.json", import.meta.url), "utf8"));
const dest = new URL("../../public/riva-catalog/hd/", import.meta.url);
await mkdir(dest, { recursive: true });
const results = [];
let index = 0;

async function download(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(15000), redirect: "error" });
  if (!res.ok) throw Error("HTTP " + res.status);
  const bytes = Buffer.from(await res.arrayBuffer());
  if (bytes.length < 1500 || bytes.length > 16000000) throw Error("Invalid file length");
  const { width, height, format } = await sharp(bytes).metadata();
  if (!["jpeg", "png", "webp"].includes(format) || !width || !height) throw Error("Invalid image");
  return { bytes, width, height, edge: Math.min(width, height) };
}

async function worker() {
  while (index < rows.length) {
    const {code, images} = rows[index++];
    const url = new URL(images[0]);
    if (!/^[a-z0-9]+$/.test(code) || url.origin !== "https://cdn03.ciceksepeti.com" ||
        !url.pathname.startsWith("/cicek/" + code + "-") || !/\.(png|jpg)$/i.test(url.pathname)) {
      throw Error("Invalid catalog asset " + code);
    }
    const file = code + "." + url.pathname.split(".").pop();
    const target = new URL(file, dest);
    let best;
    try {
      const bytes = await readFile(target);
      const {width,height} = await sharp(bytes).metadata();
      if (width && height) best = {bytes,width,height,edge:Math.min(width,height),size:"cached"};
    } catch { /* Fresh build or unreadable local asset. */ }
    if (best?.edge >= 960) {
      results.push({code,size:best.size,width:best.width,height:best.height});
      continue;
    }
    for (const size of ["XL", "L", "M", "S"]) {
      try {
        const candidate = await download(url.href.replace("/S/", "/" + size + "/"));
        if (!best || candidate.edge > best.edge) best = { ...candidate, size };
        if (best.edge >= 960 || (size !== "XL" && best.edge >= 720)) break;
      } catch (error) {
        console.warn(code, size, error.message);
      }
    }
    if (!best || best.edge < 720) {
      try {
        const original = await download("https://rivacicekantalya.com/riva-catalog/hd/" + file);
        if (!best || original.edge > best.edge) best = {...original, size:"HD"};
      } catch { console.warn("HD copy unavailable:",code); }
    }
    if (!best) {
      console.warn("Missing image:", code);
      continue;
    }
    if (best.size !== "cached") await writeFile(target, best.bytes);
    results.push({code, size: best.size, width: best.width, height: best.height});
  }
}

await Promise.all([worker(), worker(), worker()]);
results.sort((a, b) => a.code.localeCompare(b.code));
await writeFile(new URL("dimensions.json", dest), JSON.stringify(results));
const hd = results.filter(row => Math.min(row.width, row.height) >= 720);
console.log("Catalog HD:", hd.length, "/", rows.length);
if (hd.length !== rows.length) {
  console.warn("Below 720px:", results.filter(row => Math.min(row.width, row.height) < 720));
  throw Error("Check image resolution before release");
}
