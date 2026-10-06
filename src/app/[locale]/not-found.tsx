import { getLocale, getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { localizedPath } from "@/lib/site";

export default async function NotFound() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations({ locale, namespace: "meta" });
  return (
    <main id="main" tabIndex={-1} className="mx-auto max-w-[1200px] px-5 py-24 outline-none sm:px-8">
      <p className="font-mono text-sm text-accent-text">404</p>
      <h1 className="mt-2 text-[44px] font-semibold tracking-[-0.02em]">{t("notFoundTitle")}</h1>
      <p className="mt-3 text-muted">{t("notFoundBody")}</p>
      <a href={localizedPath(locale, "/")} className="mt-8 inline-flex min-h-12 items-center bg-accent px-5 font-semibold text-accent-ink no-underline">
        {t("notFoundCta")}
      </a>
    </main>
  );
}
