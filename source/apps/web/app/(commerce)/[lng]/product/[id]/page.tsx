import { redirect } from "next/navigation";

export function generateStaticParams() {
  return [{ lng: "en", id: "demo" }];
}

export default function LegacyProductDetail() {
  redirect("/products");
}
