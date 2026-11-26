import { NextResponse } from "next/server";

import { requireAdmin } from "@/lib/admin-guard";
import { safeJson } from "@/lib/request";
import {
  AdminWholesaleRepositoryError,
  deleteAdminWholesaleProductRepo,
  updateAdminWholesaleProductRepo,
} from "@/lib/repositories/admin-wholesale-repository";
import { adminWholesaleProductPatchSchema } from "@/lib/schemas";

function errorResponse(error: unknown) {
  if (error instanceof AdminWholesaleRepositoryError) {
    return NextResponse.json({ error: error.message, code: error.code }, { status: error.status });
  }
  return NextResponse.json(
    { error: "Toptan ürün işlemi tamamlanamadı.", code: "WHOLESALE_OPERATION_FAILED" },
    { status: 500 },
  );
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const deny = requireAdmin(request);
  if (deny) return deny;

  const payload = await safeJson<unknown>(request);
  if (!payload.ok) return payload.response;
  const parsed = adminWholesaleProductPatchSchema.safeParse(payload.data);
  if (!parsed.success) {
    return NextResponse.json({ errors: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const { id } = await params;
    const listing = await updateAdminWholesaleProductRepo(id, parsed.data);
    return NextResponse.json({ ok: true, listing });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const deny = requireAdmin(request);
  if (deny) return deny;

  try {
    const { id } = await params;
    const deleted = await deleteAdminWholesaleProductRepo(id);
    return NextResponse.json({ ok: true, deleted });
  } catch (error) {
    return errorResponse(error);
  }
}
