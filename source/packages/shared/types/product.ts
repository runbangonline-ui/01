export type ProductStatus = "active" | "draft" | "archived";

export type ProductTranslation = {
  lang: string;
  title: string;
  description?: string;
  features?: string[];
};

export type ProductImage = {
  url: string;
  sort?: number;
};

export type ProductAttribute = {
  key: string;
  value: string;
};

export type Category = {
  id: number;
  parentId?: number | null;
  slug: string;
  sort?: number;
};

export type ProductRecord = {
  id: number;
  sku?: string;
  slug: string;
  defaultLang: string;
  price?: number;
  stock?: number;
  status?: ProductStatus;
  categoryId?: number | null;
  createdAt?: string;
  updatedAt?: string;
  translations: ProductTranslation[];
  images: ProductImage[];
  attributes: ProductAttribute[];
};

export type ProductSummary = {
  id: number;
  sku?: string;
  slug: string;
  lang: string;
  defaultLang?: string;
  availableLanguages?: string[];
  title: string;
  description?: string;
  features?: string[];
  price?: number;
  stock?: number;
  currency?: string;
  images: ProductImage[];
  attributes: ProductAttribute[];
  category?: Category;
  updatedAt?: string;
};

export type ProductQuery = {
  lang?: string;
  search?: string;
  categoryId?: number;
  sort?: "price_asc" | "price_desc" | "latest";
  page?: number;
  pageSize?: number;
};

export type ProductResponse = {
  data: ProductSummary[];
  meta: {
    page: number;
    pageSize: number;
    total: number;
  };
};

export type ProductDetailResponse = ProductSummary & {
  createdAt?: string;
  updatedAt?: string;
};
