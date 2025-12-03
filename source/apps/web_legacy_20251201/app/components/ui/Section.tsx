import type { ReactNode } from "react";
import clsx from "../../../lib/clsx";

interface SectionProps {
  children: ReactNode;
  className?: string;
}

// EN: Page section with max-width container.
// ZH: 页面区块组件（带最大宽度容器）。
export function Section({ children, className }: SectionProps) {
  return (
    <section className={clsx("w-full py-12 md:py-20", className)}>
      <div className="mx-auto w-full max-w-6xl px-4">{children}</div>
    </section>
  );
}
