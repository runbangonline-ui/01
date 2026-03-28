import { redirect } from "next/navigation";
export function generateStaticParams() { return [{ lng: "en" }]; }
export default function LegacyProducts() { redirect("/products"); }
