import type { ProductDetailResponse, ProductResponse } from "@/types/product";

const API = (process.env.NEXT_PUBLIC_BFF_URL ?? "").replace(/\/$/, "");

async function fetchJson<T>(path: string): Promise<T> {
  const res = await fetch(`${API}${path}`, { cache: "no-store" });

  if (!res.ok) {
    throw new Error(`${res.status} ${res.statusText}`);
  }

  return res.json();
}

export async function listProducts(lang?: string): Promise<ProductResponse["data"]> {
  const search = lang ? `?lang=${encodeURIComponent(lang)}` : "";
  const payload = await fetchJson<ProductResponse | ProductResponse["data"]>(
    `/products${search}`,
  );

  if (Array.isArray((payload as ProductResponse).data)) {
    return (payload as ProductResponse).data ?? [];
  }

  return (Array.isArray(payload) ? payload : []) as ProductResponse["data"];
}

export async function getProduct(
  slug: string,
  lang?: string,
): Promise<ProductDetailResponse | null> {
  if (!slug) return null;
  const search = lang ? `?lang=${encodeURIComponent(lang)}` : "";
  const payload = await fetchJson<ProductDetailResponse | { data: ProductDetailResponse }>(
    `/products/${slug}${search}`,
  );

  if (payload && typeof payload === "object" && "data" in (payload as Record<string, unknown>)) {
    return (payload as { data: ProductDetailResponse }).data ?? null;
  }

  return (payload as ProductDetailResponse) ?? null;
}

export const getProductDetail = getProduct;
