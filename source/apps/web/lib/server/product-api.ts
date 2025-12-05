import type { Product, ProductListEnvelope } from "@/types/product";
import { ensureArray } from "../utils";

const DEFAULT_BASE_URL = "https://rbjtglobal.com/api";
const BASE_URL = (process.env.NEXT_PUBLIC_BASE_URL || DEFAULT_BASE_URL).replace(/\/$/, "");

const ROUTES = {
  list: "/api/product/v1/list",
  detail: "/api/product/v1/detail",
};

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    next: { revalidate: 180 },
  });

  if (!response.ok) {
    throw new Error(`${response.status} ${response.statusText}`);
  }

  return response.json();
}

function normalizeProduct(raw: any): Product | null {
  if (!raw) return null;

  const id = raw.id ?? raw.productId ?? raw.product_id ?? raw.sku ?? raw.code;
  const name = raw.name ?? raw.title ?? raw.product_name ?? raw.sku ?? raw.code;
  const slug = raw.slug ?? raw.handle ?? raw.permalink ?? raw.path ?? raw.url_key;
  const description = raw.description ?? raw.desc ?? raw.summary ?? raw.short_description;
  const priceValue = raw.price ?? raw.salePrice ?? raw.amount ?? raw.min_price;
  const image = raw.image ?? raw.imageUrl ?? raw.cover ?? raw.thumbnail ?? raw.picture;
  const currency = raw.currency ?? raw.currencyCode ?? raw.currency_code ?? "USD";
  const sku = raw.sku ?? raw.code ?? raw.productCode ?? raw.product_code;
  const updatedAtRaw =
    raw.updated_at ?? raw.updatedAt ?? raw.updated ?? raw.modified_at ?? raw.update_time;

  const numericPrice =
    typeof priceValue === "number" ? priceValue : Number.parseFloat(String(priceValue ?? ""));

  const updatedAt = (() => {
    if (!updatedAtRaw) return undefined;
    const date = new Date(updatedAtRaw);
    return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
  })();

  if (!id && !name) return null;

  return {
    id: String(id ?? name),
    name: String(name ?? "Product"),
    slug: slug ? String(slug) : undefined,
    updatedAt,
    description: description ? String(description) : undefined,
    price: Number.isFinite(numericPrice) ? Number(numericPrice) : undefined,
    currency,
    image,
    sku: sku ? String(sku) : undefined,
  };
}

function unwrapList(payload: ProductListEnvelope | any): any[] {
  const envelope = (payload || {}) as ProductListEnvelope;
  const collection =
    envelope.data ?? envelope.list ?? envelope.items ?? envelope.products ?? payload ?? [];

  return ensureArray(collection);
}

export async function listProducts(): Promise<Product[]> {
  try {
    const payload = await fetchJson<ProductListEnvelope | any>(`${BASE_URL}${ROUTES.list}`);
    return unwrapList(payload)
      .map((item) => normalizeProduct(item))
      .filter(Boolean) as Product[];
  } catch (error) {
    console.warn(`[product-api] Unable to load product list: ${String(error)}`);
    return [];
  }
}

export async function getProductDetail(id: string): Promise<Product | null> {
  if (!id) return null;

  try {
    const payload = await fetchJson<any>(`${BASE_URL}${ROUTES.detail}?id=${encodeURIComponent(id)}`);
    const directCandidate = normalizeProduct(payload?.data ?? payload?.product ?? payload);
    if (directCandidate) return directCandidate;

    const listCandidate = unwrapList(payload)
      .map((item) => normalizeProduct(item))
      .find((product) => product?.id === id || product?.sku === id);

    return listCandidate ?? null;
  } catch (error) {
    console.warn(`[product-api] Unable to load product detail (${id}): ${String(error)}`);
    return null;
  }
}

export { BASE_URL as PRODUCT_API_BASE_URL, ROUTES as PRODUCT_API_ROUTES };
