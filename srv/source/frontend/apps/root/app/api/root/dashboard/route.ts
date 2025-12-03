import { NextResponse } from "next/server";

export async function GET() {
  try {
    const res = await fetch("https://rbjtglobal.com/dashboard/prod_dashboard.html", {
      cache: "no-store",
    });

    const html = await res.text();
    return new NextResponse(html, {
      headers: { "Content-Type": "text/html" },
    });
  } catch (err) {
    return NextResponse.json({ error: "Dashboard unavailable" }, { status: 500 });
  }
}
