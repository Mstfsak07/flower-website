import { mkdir, readFile, writeFile } from "node:fs/promises";

const rows = JSON.parse(await readFile(new URL("./sources.json", import.meta.url), "utf8"));
const dest = new URL("../../public/riva-catalog/", import.meta.url);
await mkdir(dest, { recursive: true });
const failures = [];
let index = 0;

async function worker() {
  while (index < rows.length) {
    const {code, images} = rows[index++];
    const url = new URL(images[0]);
    if (!/^[a-z0-9]+$/.test(code) || url.origin !== "https://cdn03.ciceksepeti.com" ||
        !url.pathname.startsWith("/cicek/" + code + "-") || !/\.(png|jpg)$/i.test(url.pathname)) {
      throw new Error("Invalid catalog asset " + code);
    }
    try {
      const res = await fetch(url, {signal: AbortSignal.timeout(12000), redirect: "error"});
      if (!res.ok) throw Error("HTTP " + res.status);
      const bytes = Buffer.from(await res.arrayBuffer());
      const png = bytes.subarray(0,8).toString("hex") === "89504e470d0a1a0a";
      const jpeg = bytes.subarray(0,3).toString("hex") === "ffd8ff";
      if (!(png || jpeg) || bytes.length < 1500 || bytes.length > 8000000) throw Error("Invalid image");
      await writeFile(new URL(code + "." + url.pathname.split(".").pop(), dest), bytes);
    } catch (error) {
      console.warn(code, error.message);
      failures.push(code);
    }
  }
}

await Promise.all([worker(), worker(), worker()]);
console.log("Catalog images:", rows.length - failures.length, "/", rows.length);
if (failures.length && process.env.VERCEL_GIT_COMMIT_REF === "catalog/ciceksepeti-import") {
  throw Error("Missing catalog assets: " + failures.join(", "));
}
