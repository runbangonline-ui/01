import type { ReactNode } from "react";
import clsx from "../../../lib/clsx";

interface CardProps {
  children: ReactNode;
  className?: string;
}

// EN: Simple card container.
// ZH: 简单卡片容器组件。
export function Card({ children, className }: CardProps) {
  return (
    <div className={clsx("rounded-2xl border border-slate-200 bg-white p-6 shadow-sm", className)}>
      {children}
    </div>
  );
}
