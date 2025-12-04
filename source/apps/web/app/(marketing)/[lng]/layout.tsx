import type { ReactNode } from "react";

import { LocaleLayout, buildLocaleMetadata, generateLocaleStaticParams } from "@/lib/locale-layout";

export const dynamicParams = false;

export function generateStaticParams() {
  return generateLocaleStaticParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lng: string }>;
}) {
  return buildLocaleMetadata(params);
}

export default async function MarketingLocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ lng: string }>;
}) {
  return LocaleLayout({ children, params });
}
