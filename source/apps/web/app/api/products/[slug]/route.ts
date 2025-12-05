import { NextResponse } from "next/server";

import { getProductBySlug } from "@/lib/server/product-data";

export async function GET(request: Request, { params }: { params: { slug: string } }) {
  const { searchParams } = new URL(request.url);
  const lang = searchParams.get("lang") ?? request.headers.get("accept-language") ?? undefined;
  const product = getProductBySlug(params.slug, lang ?? undefined);

  if (!product) {
    return NextResponse.json({ message: "Not Found" }, { status: 404 });
  }

  return NextResponse.json(product);
}
