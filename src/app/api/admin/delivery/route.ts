import { NextResponse } from "next/server";

import { readCurrentAdminUser, requireAdmin } from "@/lib/admin-guard";
import { sameAdminOrigin } from "@/lib/admin-origin";
import { deliveryKey, deliverySchema } from "@/lib/delivery";
import { prisma } from "@/lib/prisma";
import { safeJson } from "@/lib/request";

export async function PUT(request: Request) {
  const deny = requireAdmin(request);
  if (deny) return deny;
  if (!await readCurrentAdminUser() || !sameAdminOrigin(request)) return NextResponse.json({ ok: false }, { status: 403 });

  const payload = await safeJson<Record<string, unknown>>(request);
  if (!payload.ok) return payload.response;
  const parsed = deliverySchema.safeParse(payload.data);
  if (!parsed.success) return NextResponse.json({ ok: false, errors: parsed.error.flatten() }, { status: 400 });

  try {
    const value = JSON.stringify(parsed.data);
    await prisma.siteSetting.upsert({ where: { key: deliveryKey }, create: { key: deliveryKey, value }, update: { value } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 503 });
  }
}
