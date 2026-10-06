import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";

export async function SiteFooter({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "footer" });
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-[1240px] flex-wrap justify-between gap-4 px-5 py-8 font-mono text-[13px] text-muted sm:px-8">
        <p>
          © {year} {t("rights")}
        </p>
        <p>{t("sources")}</p>
        <p>{t("built")}</p>
      </div>
    </footer>
  );
}
