import type { ProductDetailResponse, ProductResponse } from "@/types/product";

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE || "").replace(/\/$/, "");
const API_PREFIX = `${API_BASE || ""}/api`;

async function fetchApi<T>(path: string): Promise<T> {
  const response = await fetch(`${API_PREFIX}${path}`, {
    headers: { Accept: "application/json" },
    next: { revalidate: 180 },
  });

  if (!response.ok) {
    throw new Error(`${response.status} ${response.statusText}`);
  }

  return response.json();
}

export async function listProducts(lang?: string): Promise<ProductResponse["data"]> {
  try {
    const search = lang ? `?lang=${encodeURIComponent(lang)}` : "";
    const payload = await fetchApi<ProductResponse>(`/products${search}`);
    return payload.data;
  } catch (error) {
    console.warn(`[product-api] Unable to load product list: ${String(error)}`);
    return [];
  }
}

export async function getProductDetail(id: string, lang?: string): Promise<ProductDetailResponse | null> {
  if (!id) return null;

  try {
    const search = lang ? `?lang=${encodeURIComponent(lang)}` : "";
    return await fetchApi<ProductDetailResponse>(`/products/${encodeURIComponent(id)}${search}`);
  } catch (error) {
    console.warn(`[product-api] Unable to load product detail (${id}): ${String(error)}`);
    return null;
  }
}
