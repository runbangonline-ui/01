const BFF_BASE_URL = process.env.NEXT_PUBLIC_BFF_URL?.replace(/\/$/, "");

function ensureApiBaseUrl() {
  if (!BFF_BASE_URL) {
    throw new Error("NEXT_PUBLIC_BFF_URL is not defined");
  }
  return BFF_BASE_URL;
}

export type Product = {
  id: string | number;
  name: string;
  price?: number;
  image?: string;
  description?: string;
  [key: string]: unknown;
};

export async function getProducts(lng: string): Promise<Product[]> {
  const baseUrl = ensureApiBaseUrl();
  const res = await fetch(`${baseUrl}/products?lng=${lng}`, { cache: "no-store" });

  if (!res.ok) {
    throw new Error(`Failed to fetch /products: ${res.status} ${res.statusText}`);
  }

  return res.json();
}

export async function getProductById(id: string, lng: string): Promise<Product | null> {
  const baseUrl = ensureApiBaseUrl();
  const res = await fetch(`${baseUrl}/product/${id}?lng=${lng}`, { cache: "no-store" });

  if (res.status === 404) {
    return null;
  }

  if (!res.ok) {
    throw new Error(`Failed to fetch /product/${id}: ${res.status} ${res.statusText}`);
  }

  return res.json();
}
