import { prisma } from "@/lib/prisma";
import { mediaPrefix } from "@/lib/live-flowers";

export async function GET(_request: Request, {params}: {params: Promise<{id:string}>}) {
  const {id} = await params;
  if (!/^[a-f0-9-]{36}$/.test(id)) return new Response(null, {status:404});
  const file = await prisma.siteSetting.findUnique({ where: {key: mediaPrefix + id} });
  if (!file) return new Response(null, {status:404});
  return new Response(new Uint8Array(Buffer.from(file.value, "base64")), {
    headers: {"Content-Type":"image/webp", "Cache-Control":"public, max-age=3600", "X-Content-Type-Options":"nosniff"},
  });
}
