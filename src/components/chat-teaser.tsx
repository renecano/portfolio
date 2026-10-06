import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";

/** Estado "Próximamente" del chat. La Fase 4 lo sustituye por el componente real. */
export async function ChatTeaser({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "chat" });
  return (
    <section aria-labelledby="chat" className="defer-render mx-auto max-w-[1200px] px-5 py-12 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-8 border border-line-strong p-7 sm:p-9">
        <div className="min-w-0 flex-[999_1_420px]">
          <p className="font-mono text-[13px] text-muted">{t("status")}</p>
          <h2 id="chat" className="mt-1.5 text-[28px] font-semibold">
            {t("title")}
          </h2>
          <p className="mt-2.5 max-w-[58ch] text-muted">{t("body")}</p>
        </div>
        <button type="button" disabled className="min-h-12 cursor-not-allowed border border-dashed border-line px-5.5 text-muted">
          {t("disabled")}
        </button>
      </div>
    </section>
  );
}
