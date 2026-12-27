// Rebuilds src/lib/antalya.json from the PTT list in the MIT licensed npm package @virastack/address.
// Usage: npm pack @virastack/address, extract it, then
//   node tools/antalya-neighbourhoods.mjs <extracted>/data/provinces/7.mjs
import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const { default: raw } = await import(pathToFileURL(resolve(process.argv[2])).href);
const title = (text) => text.toLocaleLowerCase("tr-TR").replace(/(^|[\s.])(\p{L})/gu, (_, before, letter) => before + letter.toLocaleUpperCase("tr-TR"));
const spelled = {
  "A. Hisar": "Aşağı Hisar", "A. Pazarcı": "Aşağı Pazarcı", "Y.Hisar": "Yukarı Hisar", "Y.Pazarcı": "Yukarı Pazarcı",
  "Aosb1kısım": "AOSB 1. Kısım", "Aosb2kısım": "AOSB 2. Kısım", "Aosb3kısım": "AOSB 3. Kısım", "Liman Sb": "Liman Serbest Bölge",
};
const compare = (a, b) => a.localeCompare(b, "tr");
const central = ["Kepez", "Muratpaşa", "Konyaaltı", "Döşemealtı", "Aksu"];
const all = Object.fromEntries(raw.split("\n").filter(Boolean).map((line) => {
  const split = line.indexOf(";");
  const names = line.slice(split + 1).split("|").map((item) => title(item.replace(/ MAH\..*$/, "").trim())).map((name) => spelled[name] ?? name);
  return [title(line.slice(0, split)), names.sort(compare)];
}));
const order = [...central, ...Object.keys(all).filter((name) => !central.includes(name)).sort(compare)];
writeFileSync("src/lib/antalya.json", "{\n" + order.map((name) => `  ${JSON.stringify(name)}: ${JSON.stringify(all[name])}`).join(",\n") + "\n}\n");
console.log(order.length, "districts", order.reduce((sum, name) => sum + all[name].length, 0), "neighbourhoods");
