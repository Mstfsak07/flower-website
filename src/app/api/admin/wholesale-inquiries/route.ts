import { NextResponse } from "next/server";

import { requireAdmin } from "@/lib/admin-guard";
import {
  AdminWholesaleRepositoryError,
  getAdminWholesaleInquiriesDbRepo,
} from "@/lib/repositories/admin-wholesale-repository";

export async function GET(request: Request) {
  const deny = requireAdmin(request);
  if (deny) return deny;

  try {
    return NextResponse.json(await getAdminWholesaleInquiriesDbRepo());
  } catch (error) {
    if (error instanceof AdminWholesaleRepositoryError) {
      return NextResponse.json({ error: error.message, code: error.code }, { status: error.status });
    }
    return NextResponse.json({ error: "Teklif talepleri alınamadı." }, { status: 500 });
  }
}
