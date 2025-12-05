import { NextResponse } from "next/server";

import { queryProducts } from "@/lib/server/product-data";
import type { ProductQuery } from "@rbjt/shared/types/product";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query: ProductQuery = {
    lang: searchParams.get("lang") ?? request.headers.get("accept-language") ?? undefined,
    search: searchParams.get("search") ?? undefined,
    categoryId: searchParams.get("category") ? Number(searchParams.get("category")) : undefined,
    sort: (searchParams.get("sort") as ProductQuery["sort"]) ?? undefined,
    page: searchParams.get("page") ? Number(searchParams.get("page")) : undefined,
    pageSize: searchParams.get("pageSize") ? Number(searchParams.get("pageSize")) : undefined,
  };

  const result = queryProducts(query);

  return NextResponse.json(result);
}
