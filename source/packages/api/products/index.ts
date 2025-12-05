import { apiGet } from "..";
import type {
  Category,
  ProductDetailResponse,
  ProductQuery,
  ProductResponse,
} from "@rbjt/shared/types/product";

const BFF_URL = (process.env.NEXT_PUBLIC_BFF_URL ?? "").replace(/\/$/, "");
const buildProductsUrl = (path: string) => (BFF_URL ? `${BFF_URL}${path}` : path);

export async function fetchProducts(query: ProductQuery = {}): Promise<ProductResponse> {
  const searchParams = new URLSearchParams();
  if (query.lang) searchParams.set("lang", query.lang);
  if (query.search) searchParams.set("search", query.search);
  if (query.categoryId) searchParams.set("category", String(query.categoryId));
  if (query.sort) searchParams.set("sort", query.sort);
  if (query.page) searchParams.set("page", String(query.page));
  if (query.pageSize) searchParams.set("pageSize", String(query.pageSize));

  const queryString = searchParams.toString();
  const url = `${buildProductsUrl("/products")}${queryString ? `?${queryString}` : ""}`;

  return apiGet<ProductResponse>(url);
}

export async function fetchProductDetail(
  slugOrId: string,
  lang?: string,
): Promise<ProductDetailResponse> {
  const search = lang ? `?lang=${encodeURIComponent(lang)}` : "";
  return apiGet<ProductDetailResponse>(
    `${buildProductsUrl(`/products/${encodeURIComponent(slugOrId)}`)}${search}`,
  );
}

export async function fetchCategories(): Promise<Category[]> {
  return apiGet<Category[]>("/api/categories");
}
