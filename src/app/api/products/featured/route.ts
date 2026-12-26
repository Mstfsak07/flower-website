import { NextResponse } from "next/server";

import { storefront } from "@/lib/live-flowers";

export async function GET() {
  return NextResponse.json((await storefront()).filter(item => item.isFeatured));
}
