import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { baseMetadata } from "../seo/siteMetadata";

export const dynamicParams = false;
export const dynamic = "force-static";

export function generateStaticParams() {
  return [{ lng: "en" }];
}

export async function generateMetadata(): Promise<Metadata> {
  return {
    ...baseMetadata,
    alternates: { canonical: "/" },
  };
}

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: { lng: string } }) {
  if (params.lng !== "en") {
    notFound();
  }
  return <>{children}</>;
}
