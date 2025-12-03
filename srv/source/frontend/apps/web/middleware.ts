import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { supportedLocales, defaultLocale, isLocale, type Locale } from "./app/i18n/languages";
import { detectLocaleFromRequest } from "./app/i18n/detectLanguage";
import {
  CURRENCY_COOKIE,
  LOCALE_COOKIE,
  buildPreferenceCookieOptions,
  localeCurrencyMap,
} from "./app/utils/preferences";

const PUBLIC_PATHS = ["/robots.txt", "/sitemap.xml", "/favicon.ico"];

// EN: Middleware for automatic locale detection and redirect.
// ZH: 中间件：自动检测用户语言并重定向到对应语言路径 /en /zh 等。
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // EN: Skip static assets and API routes.
  // ZH: 静态资源和 API 路由不做处理。
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/static") ||
    pathname.match(/\.(.*)$/) ||
    PUBLIC_PATHS.includes(pathname) ||
    pathname.startsWith("/.well-known")
  ) {
    return NextResponse.next();
  }

  // EN: If path already starts with a valid locale, just continue.
  // ZH: 如果 URL 已含合法语言前缀（如 /en, /zh），直接放行。
  const firstSegment = pathname.split("/")[1];
  if (isLocale(firstSegment)) {
    return NextResponse.next();
  }

  // EN: Try reading locale from cookie.
  // ZH: 优先从 Cookie 中读取用户已选择语言。
  const cookieLocale = request.cookies.get(LOCALE_COOKIE)?.value as Locale | undefined;
  if (cookieLocale && isLocale(cookieLocale)) {
    return redirectWithLocale(request, cookieLocale);
  }

  // EN: Fallback to header/IP based detection.
  // ZH: 否则根据浏览器请求头 / IP 检测语言。
  const detected = detectLocaleFromRequest(request) ?? defaultLocale;

  return redirectWithLocale(request, detected);
}

function redirectWithLocale(request: NextRequest, locale: Locale) {
  const url = request.nextUrl.clone();
  const pathname = url.pathname === "/" ? "" : url.pathname;
  url.pathname = `/${locale}${pathname}`;

  const response = NextResponse.redirect(url);

  // EN: Remember user preference in cookie (1 year).
  // ZH: 用 Cookie 记住用户语言偏好（保存一年）。
  response.cookies.set(LOCALE_COOKIE, locale, buildPreferenceCookieOptions());

  const currency = localeCurrencyMap[locale] ?? "USD";
  response.cookies.set(CURRENCY_COOKIE, currency, buildPreferenceCookieOptions());

  return response;
}

export const config = {
  matcher: ["/:path*"],
};
