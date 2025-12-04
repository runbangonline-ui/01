import { redirect } from "next/navigation";
import { defaultLocale } from "./i18n/languages";

export const revalidate = 0;

export default function Page() {
  // 国际站首页走默认语言路径（例如 /en），保持与多语言目录一致
  return redirect(`/${defaultLocale}`);
}
