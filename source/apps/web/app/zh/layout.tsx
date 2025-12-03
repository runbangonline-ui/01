import type { ReactNode } from "react";
import "../globals.css";

export const metadata = {
  title: "RBJT Global 润邦集团 - 官方网站",
  description: "RBJT Global 润邦集团 - 汽车连接器与线束解决方案供应商。",
};

export default function ZhLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
