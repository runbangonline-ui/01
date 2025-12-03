import { NextRequest, NextResponse } from "next/server";

type EventPayload = {
  id: string;
  type: string;
  label?: string;
  locale?: string;
  href?: string;
  category?: string;
  metadata?: Record<string, unknown>;
};

export async function POST(request: NextRequest) {
  let payload: EventPayload | null = null;

  try {
    payload = await request.json();
  } catch (error) {
    console.error("event_parse_error", error);
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  if (!payload?.id || !payload?.type) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  console.info("event_received", {
    ...payload,
    userAgent: request.headers.get("user-agent"),
    ip: request.ip,
  });

  return NextResponse.json({ ok: true });
}
