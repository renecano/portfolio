import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { cssVars } from "@/lib/css-vars";
import { getProfile } from "@/lib/content";
import { SectionHeading } from "./section-heading";

/** Idiomas: al pasar el cursor el nombre cambia a un saludo; la barra de nivel se llena al llegar. */
export async function Languages({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "languages" });
  const { languages } = getProfile(locale);

  return (
    <section aria-labelledby="languages" data-reveal className="defer-render py-20 sm:py-24">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <SectionHeading id="languages" title={t("title")} aside={t("aside")} />
        <ul className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
          {languages.items.map((l, i) => (
            <li key={l.name} style={cssVars({ "--i": i })} className="lang stagger glow relative overflow-hidden rounded-[18px] border border-line bg-surface px-5 py-5">
              <p className="lang-flip h-[1.1em] overflow-hidden text-3xl leading-[1.1] font-semibold tracking-[-0.04em] sm:text-[40px]">
                <span>{l.name}</span>
                <span aria-hidden="true">{l.hello}</span>
              </p>
              <p className="mt-2 flex justify-between gap-2 text-sm text-muted">
                <span>{l.bar === 100 ? t("native") : t("level")}</span>
                <span className="font-semibold text-accent-text">{l.level}</span>
              </p>
              <div aria-hidden="true" className="mt-3.5 h-1 overflow-hidden rounded-full bg-line">
                <div className="lang-bar h-full rounded-full bg-accent" style={{ width: `${l.bar}%`, ...cssVars({ "--i": i }) }} />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
