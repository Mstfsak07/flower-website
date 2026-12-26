import { NextResponse } from "next/server";

import { requireAdmin } from "@/lib/admin-guard";
import { getAdminSettingsRepo } from "@/lib/repositories/admin-repository";
import { safeJson } from "@/lib/request";
import { businessKey, businessSchema } from "@/lib/business";
import { prisma } from "@/lib/prisma";
import { readBusiness } from "@/lib/read-business";
import { readCurrentAdminUser } from "@/lib/admin-guard";

export async function GET(request: Request) {
  const deny = requireAdmin(request);
  if (deny) return deny;

  return NextResponse.json({...await getAdminSettingsRepo(), business:(await readBusiness()).data});
}

export async function PATCH(request: Request) {
  const deny = requireAdmin(request);
  if (deny) return deny;

  if (!await readCurrentAdminUser() || request.headers.get("origin") !== new URL(request.url).origin)
    return NextResponse.json({ok:false},{status:403});
  const payload = await safeJson<Record<string, unknown>>(request);
  if (!payload.ok) return payload.response;

  const parsed = businessSchema.safeParse(payload.data);
  if (!parsed.success) {
    return NextResponse.json({ errors: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const saved = await prisma.$transaction(async tx => {
      const current = await tx.siteSetting.findUnique({where:{key:businessKey}});
      const old = current ? businessSchema.parse(JSON.parse(current.value)) : {};
      const value = JSON.stringify({...old,...parsed.data});
      return tx.siteSetting.upsert({where:{key:businessKey},create:{key:businessKey,value},update:{value}});
    }, {isolationLevel:"Serializable"});
    return NextResponse.json({ok:true,settings:JSON.parse(saved.value)});
  } catch {
    return NextResponse.json({ok:false},{status:503});
  }
}
