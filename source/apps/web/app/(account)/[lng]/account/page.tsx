import { redirect } from "next/navigation";

export function generateStaticParams() {
  return [{ lng: "en" }];
}

export default function LegacyAccountPage() {
  redirect("/contact");
}
