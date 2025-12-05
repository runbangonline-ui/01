import type {
  Category,
  ProductDetailResponse,
  ProductQuery,
  ProductRecord,
  ProductResponse,
  ProductSummary,
  ProductTranslation,
} from "@rbjt/shared/types/product";

const categories: Category[] = [
  { id: 1, parentId: null, slug: "electronics", sort: 1 },
  { id: 2, parentId: 1, slug: "mobile-devices", sort: 2 },
  { id: 3, parentId: null, slug: "industrial", sort: 3 },
];

const products: ProductRecord[] = [
  {
    id: 101,
    sku: "RBJT-PHONE-01",
    slug: "atlas-phone",
    defaultLang: "en",
    price: 499,
    stock: 120,
    status: "active",
    categoryId: 2,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    translations: [
      {
        lang: "en",
        title: "Atlas Smartphone",
        description: "Flagship 5G smartphone with global bands.",
        features: ["6.7\" AMOLED display", "Triple-lens camera", "Dual SIM international"],
      },
      {
        lang: "zh",
        title: "Atlas 智能手机",
        description: "支持全球频段的旗舰 5G 手机。",
        features: ["6.7英寸AMOLED屏", "三摄像头", "双卡国际"],
      },
      {
        lang: "es",
        title: "Atlas Teléfono Inteligente",
        description: "Teléfono 5G insignia con bandas globales.",
        features: ["Pantalla AMOLED 6.7\"", "Cámara triple", "Dual SIM internacional"],
      },
    ],
    images: [
      { url: "https://cdn.rbjtglobal.com/products/atlas-phone/main.jpg", sort: 1 },
      { url: "https://cdn.rbjtglobal.com/products/atlas-phone/side.jpg", sort: 2 },
    ],
    attributes: [
      { key: "color", value: "graphite" },
      { key: "memory", value: "256GB" },
    ],
  },
  {
    id: 102,
    sku: "RBJT-ROUTER-02",
    slug: "voyager-router",
    defaultLang: "en",
    price: 189,
    stock: 80,
    status: "active",
    categoryId: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    translations: [
      {
        lang: "en",
        title: "Voyager Wi-Fi Router",
        description: "Dual-WAN router built for cross-border offices.",
        features: ["Wi-Fi 6", "SD-WAN ready", "Cloud management"],
      },
      {
        lang: "zh",
        title: "Voyager 无线路由器",
        description: "为跨境办公室打造的双WAN路由。",
        features: ["Wi-Fi 6", "SD-WAN", "云管理"],
      },
    ],
    images: [{ url: "https://cdn.rbjtglobal.com/products/voyager-router/front.jpg", sort: 1 }],
    attributes: [
      { key: "ports", value: "4x LAN" },
      { key: "warranty", value: "3 years" },
    ],
  },
  {
    id: 103,
    sku: "RBJT-PUMP-03",
    slug: "nova-pump",
    defaultLang: "en",
    price: 1299,
    stock: 15,
    status: "draft",
    categoryId: 3,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    translations: [
      {
        lang: "en",
        title: "Nova Industrial Pump",
        description: "High-pressure pump for manufacturing lines.",
        features: ["Stainless steel", "Remote monitoring", "CE certified"],
      },
      {
        lang: "es",
        title: "Nova Bomba Industrial",
        description: "Bomba de alta presión para líneas de fabricación.",
        features: ["Acero inoxidable", "Monitoreo remoto", "Certificación CE"],
      },
    ],
    images: [
      { url: "https://cdn.rbjtglobal.com/products/nova-pump/hero.jpg", sort: 1 },
      { url: "https://cdn.rbjtglobal.com/products/nova-pump/control.jpg", sort: 2 },
    ],
    attributes: [
      { key: "material", value: "SS316" },
      { key: "capacity", value: "120L/min" },
    ],
  },
];

function resolveTranslation(
  product: ProductRecord,
  lang?: string,
): ProductTranslation {
  const normalizedLang = lang?.slice(0, 2).toLowerCase();
  const match = normalizedLang
    ? product.translations.find((t) => t.lang === normalizedLang)
    : undefined;
  return match ?? product.translations.find((t) => t.lang === product.defaultLang) ?? product.translations[0];
}

function mapProductSummary(product: ProductRecord, lang?: string): ProductSummary {
  const translation = resolveTranslation(product, lang);
  const category = categories.find((c) => c.id === product.categoryId);

  return {
    id: product.id,
    sku: product.sku,
    slug: product.slug,
    lang: translation.lang,
    defaultLang: product.defaultLang,
    availableLanguages: product.translations.map((t) => t.lang),
    title: translation.title,
    description: translation.description,
    features: translation.features,
    price: product.price,
    stock: product.stock,
    images: [...product.images].sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0)),
    attributes: product.attributes,
    category,
    updatedAt: product.updatedAt,
  };
}

export function queryProducts(query: ProductQuery = {}): ProductResponse {
  const lang = query.lang ?? "en";
  const search = query.search?.toLowerCase();
  const page = query.page && query.page > 0 ? query.page : 1;
  const pageSize = query.pageSize && query.pageSize > 0 ? query.pageSize : 20;

  let result = products
    .filter((item) => item.status !== "archived")
    .filter((item) => {
      if (query.categoryId) return item.categoryId === query.categoryId;
      return true;
    })
    .filter((item) => {
      if (!search) return true;
      const translation = resolveTranslation(item, lang);
      return (
        translation.title.toLowerCase().includes(search) ||
        (translation.description ?? "").toLowerCase().includes(search) ||
        (item.sku ?? "").toLowerCase().includes(search)
      );
    });

  if (query.sort === "price_asc") {
    result = [...result].sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
  } else if (query.sort === "price_desc") {
    result = [...result].sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
  } else if (query.sort === "latest") {
    result = [...result].sort((a, b) => (b.updatedAt ?? "").localeCompare(a.updatedAt ?? ""));
  }

  const total = result.length;
  const start = (page - 1) * pageSize;
  const paginated = result.slice(start, start + pageSize);

  return {
    data: paginated.map((item) => mapProductSummary(item, lang)),
    meta: {
      page,
      pageSize,
      total,
    },
  };
}

export function getProductBySlug(slugOrId: string, lang?: string): ProductDetailResponse | null {
  const product = products.find(
    (item) => item.slug === slugOrId || String(item.id) === String(slugOrId) || item.sku === slugOrId,
  );
  if (!product) return null;

  return {
    ...mapProductSummary(product, lang),
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
  };
}

export function listCategories(): Category[] {
  return categories;
}

export function listAllProducts(): ProductRecord[] {
  return products;
}
