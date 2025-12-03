"use client";

import type { InputHTMLAttributes } from "react";
import clsx from "../../../lib/clsx";

// EN: Basic input component.
// ZH: 基础输入框组件。
export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  const { className, ...rest } = props;
  return (
    <input
      className={clsx(
        "w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500",
        className
      )}
      {...rest}
    />
  );
}
