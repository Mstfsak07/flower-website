import { NextResponse } from "next/server";

import { requireAdmin } from "@/lib/admin-guard";
import { safeJson } from "@/lib/request";
import {
  AdminWholesaleRepositoryError,
  createAdminWholesaleProductRepo,
  getAdminWholesaleCatalogRepo,
} from "@/lib/repositories/admin-wholesale-repository";
import {
  adminWholesaleCatalogFilterSchema,
  adminWholesaleProductSchema,
} from "@/lib/schemas";

function errorResponse(error: unknown) {
  if (error instanceof AdminWholesaleRepositoryError) {
    return NextResponse.json({ error: error.message, code: error.code }, { status: error.status });
  }
  return NextResponse.json(
    { error: "Toptan ürün işlemi tamamlanamadı.", code: "WHOLESALE_OPERATION_FAILED" },
    { status: 500 },
  );
}

export async function GET(request: Request) {
  const deny = requireAdmin(request);
  if (deny) return deny;

  const url = new URL(request.url);
  const parsed = adminWholesaleCatalogFilterSchema.safeParse({
    q: url.searchParams.get("q") ?? undefined,
    category: url.searchParams.get("category") ?? undefined,
    active: url.searchParams.get("active") ?? undefined,
  });
  if (!parsed.success) {
    return NextResponse.json({ errors: parsed.error.flatten() }, { status: 400 });
  }

  try {
    return NextResponse.json(
      await getAdminWholesaleCatalogRepo({
        search: parsed.data.q,
        categorySlug: parsed.data.category,
        active: parsed.data.active,
      }),
    );
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  const deny = requireAdmin(request);
  if (deny) return deny;

  const payload = await safeJson<unknown>(request);
  if (!payload.ok) return payload.response;
  const parsed = adminWholesaleProductSchema.safeParse(payload.data);
  if (!parsed.success) {
    return NextResponse.json({ errors: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const listing = await createAdminWholesaleProductRepo(parsed.data);
    return NextResponse.json({ ok: true, listing }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
