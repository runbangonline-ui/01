import { apiGet } from "..";
import type {
  Category,
  ProductDetailResponse,
  ProductQuery,
  ProductResponse,
} from "@rbjt/shared/types/product";

export async function fetchProducts(query: ProductQuery = {}): Promise<ProductResponse> {
  const searchParams = new URLSearchParams();
  if (query.lang) searchParams.set("lang", query.lang);
  if (query.search) searchParams.set("search", query.search);
  if (query.categoryId) searchParams.set("category", String(query.categoryId));
  if (query.sort) searchParams.set("sort", query.sort);
  if (query.page) searchParams.set("page", String(query.page));
  if (query.pageSize) searchParams.set("pageSize", String(query.pageSize));

  return apiGet<ProductResponse>(`/api/products?${searchParams.toString()}`);
}

export async function fetchProductDetail(
  slugOrId: string,
  lang?: string,
): Promise<ProductDetailResponse> {
  const search = lang ? `?lang=${encodeURIComponent(lang)}` : "";
  return apiGet<ProductDetailResponse>(`/api/products/${encodeURIComponent(slugOrId)}${search}`);
}

export async function fetchCategories(): Promise<Category[]> {
  return apiGet<Category[]>("/api/categories");
}
