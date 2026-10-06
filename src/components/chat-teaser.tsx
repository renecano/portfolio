import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";

/** Estado "Próximamente" del chat. La Fase 4 lo sustituye por el componente real. */
export async function ChatTeaser({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "chat" });
  return (
    <section aria-labelledby="chat" className="defer-render mx-auto max-w-[1200px] px-5 py-10 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-6 rounded-2xl border border-l-4 border-line border-l-accent bg-surface p-7 shadow-card sm:p-9">
        <div className="min-w-0 flex-[999_1_420px]">
          <p className="text-[13px] font-semibold text-accent-text">{t("status")}</p>
          <h2 id="chat" className="mt-1 text-2xl font-semibold tracking-tight">
            {t("title")}
          </h2>
          <p className="mt-1.5 max-w-[60ch] text-muted">{t("body")}</p>
        </div>
        <button type="button" disabled className="min-h-11 cursor-not-allowed rounded-lg border border-line bg-subtle px-4.5 font-semibold text-muted">
          {t("disabled")}
        </button>
      </div>
    </section>
  );
}
