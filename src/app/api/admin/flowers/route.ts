import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { z } from "zod";
import { sameAdminOrigin } from "@/lib/admin-origin";
import { readCurrentAdminUser } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";
import { products, categories } from "@/lib/data";
import { itemPrefix, mediaPrefix, mediaPath } from "@/lib/live-flowers";
import { slugify } from "@/lib/utils";
import { currencies } from "@/lib/money";
import type { Product } from "@/lib/types";

export const runtime = "nodejs";

const identity = {
  id: z.string().regex(/^[a-zA-Z0-9-]{1,90}$/).optional(),
  revision: z.string().max(90).optional(),
};
const command = z.discriminatedUnion("action", [
  z.object({...identity, action:z.literal("stock"), closed:z.boolean()}),
  z.object({...identity, action:z.literal("archive"), archived:z.boolean()}),
  z.object({...identity, action:z.literal("save"),
    name:z.string().trim().min(2).max(125), nameEn:z.string().trim().max(125),
    description:z.string().trim().max(1500), tags:z.array(z.string().max(80)).min(1).max(40),
    quantity:z.number().int().min(0).max(999999).nullable(), closed:z.boolean(),
    price:z.number().int().min(1).max(99999999).nullable(), confirmed:z.boolean(),
    currency:z.enum(currencies), note:z.string().trim().max(500),
    featured:z.boolean(), photos:z.array(z.string().max(180)).min(1).max(6),
  }),
]);
const fail = (error: string, status=400) => Response.json({error},{status});
const conflict = () => fail("Bu ürün başka bir oturumda değişti. Sayfayı yenileyip tekrar deneyin.",409);

export async function POST(request: Request) {
  if (!await readCurrentAdminUser()) return fail("Yönetici oturumu gerekli.",403);
  if (!sameAdminOrigin(request)) return fail("Geçersiz istek kaynağı.",403);
  if (!process.env.DATABASE_URL) return fail("Kalıcı kayıt için veritabanı bağlantısı gerekiyor.",503);
  if (Number(request.headers.get("content-length")) > 4200000) return fail("Dosyalar çok büyük.",413);

  let form: FormData;
  let payload: unknown;
  try {
    form = await request.formData();
    payload = JSON.parse(String(form.get("command")));
  } catch { return fail("Form okunamadı."); }
  const parsed = command.safeParse(payload);
  if (!parsed.success) return fail("Ürün adı, kategori, fiyat, stok ve fotoğrafları kontrol edin.");
  const input = parsed.data;
  const id = input.id ?? "custom-" + randomUUID();
  const key = itemPrefix + id;
  try {
    const stored = await prisma.siteSetting.findUnique({where:{key}});
    const current: Product | undefined = stored ? JSON.parse(stored.value) : products.find(p => p.id === id);
    if (input.id && !current) return fail("Ürün bulunamadı.",404);
    if (current?.revision !== input.revision) return conflict();
    const uploads: {key:string;value:string}[] = [];
    let next: Product;
    if (input.action === "save") {
      if (input.confirmed && !input.price) return fail("Onay için bir fiyat girin.");
      const category = categories.find(c => c.slug === input.tags[0] && c.group === "type");
      if (!category || input.tags.some(tag => !categories.some(c => c.slug === tag))) return fail("Geçersiz kategori.");
      if (new Set(input.photos).size !== input.photos.length) return fail("Görsel tekrar ediyor.");
      const images: Product["images"] = [];
      for (const token of input.photos) {
        const existing = current?.images.find(item => item.id === token);
        if (existing) {
          images.push({...existing, altText:input.name, sortOrder:images.length+1});
          continue;
        }
        const file = form.get(token);
        if (!(file instanceof File) || !file.size || file.size > 4100000) return fail("Görsel yüklenemedi.");
        const mediaId = randomUUID();
        try {
          const image = sharp(Buffer.from(await file.arrayBuffer()), {limitInputPixels:36000000});
          const info = await image.metadata();
          if (!["jpeg","png","webp"].includes(info.format ?? "") || (info.pages ?? 1)>1) return fail("JPG, PNG veya WebP seçin.");
          const data = await image.rotate().resize({width:1600,height:1800,fit:"inside",withoutEnlargement:true})
            .webp({quality:90}).toBuffer();
          uploads.push({key:mediaPrefix+mediaId, value:data.toString("base64")});
        } catch { return fail("Fotoğraf okunamadı. Başka bir görsel seçin."); }
        images.push({id:mediaId, imageUrl:mediaPath+mediaId, altText:input.name, sortOrder:images.length+1});
      }
      const code = id.slice(-10);
      next = {
        id, sku: current?.sku ?? "RV-" + code.toUpperCase(),
        slug: current?.slug ?? (slugify(input.name) || "cicek") + "-" + code,
        name:input.name, nameEn:input.nameEn || input.name,
        categoryId:category.id, catalogTags:[...new Set(input.tags)], shortDescription:category.name,
        description:input.description, images, quoteOnly:true, confirmedPrice:input.confirmed && input.price !== null,
        approvedPrice: input.confirmed && input.price ? input.price / 100 : undefined,
        basePrice:(input.price ?? 0)/100, currency:input.currency, note:input.note || undefined, costPrice:current?.costPrice ?? 0,
        stockTracking:input.quantity !== null, stockQuantity:input.quantity ?? 0, stockClosed:input.closed,
        isActive:current?.isActive ?? true, isFeatured:input.featured,
        minPreparationHours:current?.minPreparationHours ?? 0,
        deliveryZoneIds:current?.deliveryZoneIds ?? [], options:current?.options ?? [], variants:current?.variants ?? [],
      };
    } else {
      if (!current) return fail("Ürün bulunamadı.",404);
      if (input.action === "stock" && !input.closed && current.stockTracking && current.stockQuantity === 0)
        return fail("Önce stok adedini artırın.");
      next = input.action === "archive" ? {...current,isActive:!input.archived} : {...current,stockClosed:input.closed};
    }
    next.revision = new Date().toISOString() + "-" + randomUUID();
    const removed = (current?.images ?? []).filter(img => img.imageUrl === mediaPath+img.id && !next.images.some(i => i.id === img.id));
    await prisma.$transaction(async tx => {
      const value = JSON.stringify(next);
      if (stored) {
        const result = await tx.siteSetting.updateMany({where:{key,value:stored.value},data:{value}});
        if (!result.count) throw Error("conflict");
      } else {
        await tx.siteSetting.create({data:{key,value}});
      }
      if (uploads.length) await tx.siteSetting.createMany({data:uploads});
      if (removed.length) await tx.siteSetting.deleteMany({where:{key:{in:removed.map(img => mediaPrefix+img.id)}}});
    });
    return Response.json({item:next});
  } catch (error) {
    if (error instanceof Error && (error.message === "conflict" || ("code" in error && error.code === "P2002"))) return conflict();
    return fail("Veritabanına kaydedilemedi. Bağlantıyı kontrol edip tekrar deneyin.",503);
  }
}
