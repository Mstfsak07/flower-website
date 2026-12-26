import {expect,it,vi} from "vitest";
import {products} from "./data";
import sitemap from "@/app/sitemap";
import {pageMetadata} from "./page-metadata";

vi.mock("@/lib/live-flowers",()=>({storefront:async()=>products}));
it("publishes unique canonical URLs and no transaction or account routes",async()=>{
 const urls=(await sitemap()).map(entry=>new URL(entry.url).pathname);
 expect(new Set(urls).size).toBe(urls.length);
 expect(urls.filter(path=>path.startsWith("/urun/"))).toHaveLength(55);
 expect(urls.some(path=>/^\/(admin|hesabim|giris|kayit-ol|teslimat-ve-iade|odeme|sepet|siparis)/.test(path))).toBe(false);
 expect(urls).toContain("/on-bilgilendirme-formu");
 expect(pageMetadata("/sss","Sorular","Açıklama").openGraph?.url).toBe("/sss");
});
