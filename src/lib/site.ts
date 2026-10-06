import { DEFAULT_LOCALE, LOCALES, PATHNAMES } from "@/i18n/pathnames";
import type { Locale } from "@/i18n/routing";

/** URL pública del sitio: variable explícita, si no la de Vercel, si no localhost. */
export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");
  const vercel = process.env.VERCEL_ENV === "production" ? process.env.VERCEL_PROJECT_PRODUCTION_URL : process.env.VERCEL_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

/** Solo producción se indexa; previews y local llevan noindex. */
export const isIndexable = () => process.env.VERCEL_ENV === "production" || process.env.SITE_INDEXABLE === "true";

type Pathname = keyof typeof PATHNAMES;
export type Href = "/" | { pathname: Exclude<Pathname, "/">; params: Record<string, string> };

/**
 * Ruta pública localizada a partir de la ruta interna, sin cargar la navegación de next-intl
 * (que registraría su Link como componente de cliente en todas las páginas).
 */
export function localizedPath(locale: Locale, href: Href): string {
  if (href === "/") return `/${locale}`;
  let path: string = PATHNAMES[href.pathname][locale];
  for (const [k, v] of Object.entries(href.params)) path = path.replace(`[${k}]`, encodeURIComponent(v));
  return `/${locale}${path}`;
}

/** Mapa hreflang → URL absoluta para una ruta, más x-default al idioma por defecto. */
export function languageAlternates(href: Href) {
  const base = getSiteUrl();
  const languages: Record<string, string> = {};
  for (const l of LOCALES) languages[l] = base + localizedPath(l, href);
  languages["x-default"] = base + localizedPath(DEFAULT_LOCALE, href);
  return languages;
}
