import { defineRouting } from "next-intl/routing";
import { DEFAULT_LOCALE, LOCALE_COOKIE, LOCALES, PATHNAMES } from "./pathnames";

export const routing = defineRouting({
  locales: LOCALES,
  defaultLocale: DEFAULT_LOCALE,
  localePrefix: "always",
  pathnames: PATHNAMES,
  // Recuerda la elección de idioma un año; la primera visita usa Accept-Language.
  localeCookie: { maxAge: LOCALE_COOKIE.maxAge, sameSite: "lax" },
});

export type Locale = (typeof routing.locales)[number];
