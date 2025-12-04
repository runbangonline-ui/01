import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const payload = await request.json();

  // Next.js 16 不提供 request.ip → 使用标准 Header 获取客户端 IP
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-real-ip") ||
    "0.0.0.0";

  const event = {
    ...payload,
    userAgent: request.headers.get("user-agent"),
    ip,
  };

  // TODO: 如果你有存储逻辑放这里
  // await saveEvent(event);

  return NextResponse.json({ ok: true });
}
