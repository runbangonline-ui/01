import { NextRequest, NextResponse } from "next/server";
import { isLocale, type Locale } from "../../i18n/languages";
import {
  CURRENCY_COOKIE,
  LOCALE_COOKIE,
  buildPreferenceCookieOptions,
  localeCurrencyMap,
} from "../../utils/preferences";

export async function POST(request: NextRequest) {
  try {
    const { locale } = await request.json();
    const nextLocale = (isLocale(locale) ? locale : "en") as Locale;
    const currency = localeCurrencyMap[nextLocale] ?? "USD";

    const response = NextResponse.json({ success: true });
    const options = buildPreferenceCookieOptions();
    response.cookies.set(LOCALE_COOKIE, nextLocale, options);
    response.cookies.set(CURRENCY_COOKIE, currency, options);
    return response;
  } catch (error) {
    console.error("preference_write_error", error);
    return NextResponse.json({ error: "Unable to update preferences" }, { status: 400 });
  }
}
