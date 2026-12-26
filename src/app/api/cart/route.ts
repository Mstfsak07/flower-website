import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({
    mode: "client-managed",
    message: "Sepetiniz bu cihazda saklanır.",
  });
}
