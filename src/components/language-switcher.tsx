"use client";

import { usePathname } from "next/navigation";
import { LOCALE_COOKIE } from "@/i18n/pathnames";
import { switchLocalePath } from "@/lib/locale-path";

export type LanguageSwitcherLabels = { text: string; label: string; target: "es" | "en" };

/** Enlace a la misma página en el otro idioma. Guarda la elección en la cookie de idioma. */
export function LanguageSwitcher({ labels }: { labels: LanguageSwitcherLabels }) {
  const pathname = usePathname() ?? "/";
  const href = switchLocalePath(pathname, labels.target);

  return (
    <a
      href={href}
      hrefLang={labels.target}
      lang={labels.target}
      aria-label={labels.label}
      onClick={() => {
        document.cookie = `${LOCALE_COOKIE.name}=${labels.target}; max-age=${LOCALE_COOKIE.maxAge}; path=/; samesite=lax`;
      }}
      className="inline-flex min-h-11 items-center rounded-xl border border-line bg-surface px-3.5 font-mono text-[13px] no-underline shadow-soft hover:border-accent"
    >
      {labels.text}
    </a>
  );
}
