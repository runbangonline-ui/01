"use client";

import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import clsx from "../../../lib/clsx";
import { trackCta } from "../../utils/tracking";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost";
  trackingId?: string;
  trackingLocale?: string;
  trackingPosition?: string;
}

interface ButtonLinkProps {
  children: ReactNode;
  href: string;
  variant?: "primary" | "secondary" | "ghost";
  className?: string;
  ariaLabel?: string;
  trackingId?: string;
  trackingLocale?: string;
  trackingPosition?: string;
}

// EN: Basic button component.
// ZH: 通用按钮组件。
export function Button({
  children,
  className,
  variant = "primary",
  trackingId,
  trackingLocale,
  trackingPosition,
  onClick,
  ...rest
}: ButtonProps) {
  const base =
    "inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-medium transition";
  const styles: Record<NonNullable<ButtonProps["variant"]>, string> = {
    primary: "bg-blue-600 text-white hover:bg-blue-700",
    secondary: "bg-slate-100 text-slate-900 hover:bg-slate-200",
    ghost: "bg-transparent text-slate-900 hover:bg-slate-100",
  };

  return (
    <button
      className={clsx(base, styles[variant], className)}
      onClick={(event) => {
        if (trackingId) {
          trackCta({ id: trackingId, label: String(children), locale: trackingLocale, position: trackingPosition });
        }
        onClick?.(event);
      }}
      {...rest}
    >
      {children}
    </button>
  );
}

// EN: Link-styled button for navigational CTAs.
// ZH: 具备按钮样式的 Link 组件，适合跳转类 CTA。
export function ButtonLink({
  children,
  className,
  href,
  variant = "primary",
  ariaLabel,
  trackingId,
  trackingLocale,
  trackingPosition,
}: ButtonLinkProps) {
  const base =
    "inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-medium transition no-underline";
  const styles: Record<NonNullable<ButtonLinkProps["variant"]>, string> = {
    primary: "bg-blue-600 text-white hover:bg-blue-700",
    secondary: "bg-slate-100 text-slate-900 hover:bg-slate-200",
    ghost: "bg-transparent text-slate-900 hover:bg-slate-100",
  };

  return (
    <Link
      href={href}
      aria-label={ariaLabel}
      className={clsx(base, styles[variant], className)}
      onClick={() => {
        if (trackingId) {
          trackCta({ id: trackingId, label: String(children), href, locale: trackingLocale, position: trackingPosition });
        }
      }}
    >
      {children}
    </Link>
  );
}
