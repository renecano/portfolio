import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";

/** Estado "Próximamente" del chat. La Fase 4 lo sustituye por el componente real. */
export async function ChatTeaser({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "chat" });
  return (
    <section aria-labelledby="chat" className="defer-render mx-auto max-w-[1240px] px-5 py-12 sm:px-8">
      <div className="bg-brand relative flex flex-wrap items-center justify-between gap-8 overflow-hidden rounded-[2rem] p-8 text-white shadow-glow sm:p-11">
        <span aria-hidden="true" className="absolute -right-16 -bottom-24 size-72 rounded-full bg-coral/80" />
        <span aria-hidden="true" className="absolute top-8 right-40 size-16 rotate-12 rounded-2xl bg-sun/90" />
        <div className="relative min-w-0 flex-[999_1_420px]">
          <span className="inline-block rounded-full bg-sun px-3 py-1 text-[13px] font-bold text-night">{t("status")}</span>
          <h2 id="chat" className="mt-4 font-display text-4xl font-extrabold tracking-tight">
            {t("title")}
          </h2>
          <p className="mt-3 max-w-[56ch] text-lg text-white">{t("body")}</p>
        </div>
        <button type="button" disabled className="relative min-h-13 cursor-not-allowed rounded-2xl bg-white px-6 font-bold text-night">
          {t("disabled")}
        </button>
      </div>
    </section>
  );
}
