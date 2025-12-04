import { NextRequest, NextResponse } from "next/server";

export async function OPTIONS() {
  return NextResponse.json({}, { status: 200 });
}

export async function POST(request: NextRequest) {
  const payload = await request.json();

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-real-ip") ||
    "0.0.0.0";

  return NextResponse.json({
    ok: true,
    userAgent: request.headers.get("user-agent"),
    ip,
    ...payload,
  });
}
