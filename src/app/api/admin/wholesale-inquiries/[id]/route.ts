import { NextResponse } from "next/server";

import { requireAdmin } from "@/lib/admin-guard";
import { safeJson } from "@/lib/request";
import {
  AdminWholesaleRepositoryError,
  updateAdminWholesaleInquiryStatusRepo,
} from "@/lib/repositories/admin-wholesale-repository";
import { adminInquiryStatusSchema } from "@/lib/schemas";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const deny = requireAdmin(request);
  if (deny) return deny;

  const payload = await safeJson<unknown>(request);
  if (!payload.ok) return payload.response;
  const parsed = adminInquiryStatusSchema.safeParse(payload.data);
  if (!parsed.success) {
    return NextResponse.json({ errors: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const { id } = await params;
    const inquiry = await updateAdminWholesaleInquiryStatusRepo(id, parsed.data.status);
    return NextResponse.json({ ok: true, inquiry });
  } catch (error) {
    if (error instanceof AdminWholesaleRepositoryError) {
      return NextResponse.json({ error: error.message, code: error.code }, { status: error.status });
    }
    return NextResponse.json({ error: "Teklif durumu güncellenemedi." }, { status: 500 });
  }
}
