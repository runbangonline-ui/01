export type Product = {
  id: string;
  name: string;
  slug?: string;
  updatedAt?: string;
  description?: string;
  price?: number;
  currency?: string;
  image?: string;
  sku?: string;
};

export type ProductListEnvelope = {
  data?: unknown;
  list?: unknown;
  items?: unknown;
  products?: unknown;
};
