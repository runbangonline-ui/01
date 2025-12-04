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
    </div>
  );
}
