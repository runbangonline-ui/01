import { FAKE_PRODUCTS } from "@/app/i18n/fake-products";

export default function ProductDetailPage({
  params,
}: {
  params: { lng: string; id: string };
}) {
  const product = FAKE_PRODUCTS.find((p) => p.id === Number(params.id));
  if (!product) return <div>Product Not Found</div>;

  return (
    <div className="p-8">
      <img src={product.image} className="w-96 h-96 object-cover" />
      <h1 className="text-3xl font-bold mt-4">{product.name}</h1>
      <p className="text-2xl text-primary mt-2">${product.price}</p>
  const lng: Locale = resolveLocale(params?.lng);
  const dict = await getDictionary(lng);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-2xl font-semibold mb-2">
        {dict.page_product_detail_title.replace("{id}", params.id)}
      </h1>
      <p className="text-sm text-slate-600">{dict.page_product_detail_desc.replace("{lng}", lng)}</p>
      <p className="mt-4 text-sm text-slate-500">{dict.hero_title}</p>
    </div>
  );
}
