import { NextResponse } from "next/server";

import { generateBouquetBrief } from "@/lib/services/bouquet-ai-service";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as unknown;
    const result = await generateBouquetBrief(body);
    return NextResponse.json({...result, warning:undefined});
  } catch {
    return NextResponse.json({ error: "Öneri hazırlanamadı. Lütfen tekrar deneyin." }, { status: 400 });
  }
}
