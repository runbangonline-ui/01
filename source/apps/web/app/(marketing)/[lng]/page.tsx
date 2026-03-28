import { redirect } from "next/navigation";

export function generateStaticParams() {
  return [{ lng: "en" }];
}

export default function LegacyLocalePage({ params }: { params: { lng: string } }) {
  if (params.lng === "en") {
    redirect("/");
  }
  redirect("/");
}
