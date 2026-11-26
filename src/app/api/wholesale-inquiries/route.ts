import { NextResponse } from "next/server";

import { wholesaleInquirySchema } from "@/lib/schemas";
import { notifyWholesaleInquiryCreated } from "@/lib/services/notification-service";
import {
  createValidatedWholesaleInquiry,
  WholesaleInquiryError,
} from "@/lib/services/wholesale-inquiry-service";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Geçersiz istek gövdesi.", code: "INVALID_JSON" },
      { status: 400 },
    );
  }

  const parsed = wholesaleInquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Form alanlarını kontrol edin.", errors: parsed.error.flatten() },
      { status: 400 },
    );
  }

  try {
    const inquiry = await createValidatedWholesaleInquiry(parsed.data);

    // Notification failure must not invalidate a successfully persisted inquiry.
    notifyWholesaleInquiryCreated(inquiry).catch(() => undefined);

    return NextResponse.json({ ok: true, inquiry }, { status: 201 });
  } catch (error) {
    if (error instanceof WholesaleInquiryError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.status },
      );
    }

    return NextResponse.json(
      { error: "Teklif talebi şu anda kaydedilemedi.", code: "INQUIRY_CREATE_FAILED" },
      { status: 500 },
    );
  }
}
