import { NextResponse } from "next/server";

import { listCategories } from "@/lib/server/product-data";

export async function GET() {
  return NextResponse.json(listCategories());
}
