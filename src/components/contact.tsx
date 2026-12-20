import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { cssVars } from "@/lib/css-vars";
import { getProfile } from "@/lib/content";
import { encodeEmail } from "@/lib/obfuscate";
import { EmailReveal } from "./email-reveal";

/** Cierre de la portada: la invitación en grande, el correo (se muestra al pedirlo) y los demás enlaces. */
export async function Contact({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "contact" });
  const cv = await getTranslations({ locale, namespace: "cv" });
  const { contact } = getProfile(locale);

  return (
    <section aria-labelledby="contact" data-reveal className="defer-render group relative overflow-hidden border-t border-line py-28 text-center sm:py-36">
      <div className="mx-auto flex max-w-[1200px] flex-col items-center px-5 sm:px-8">
        <p className="stagger max-w-[46ch] text-muted">{t("body")}</p>
        <h2 id="contact" className="big-link stagger mt-3 text-[clamp(3.5rem,11vw,10.5rem)] leading-none font-bold tracking-[-0.06em] group-hover:bg-[position:0_0]">
          {t("title")}
        </h2>
        <div className="stagger mt-10 flex flex-col items-center gap-5" style={cssVars({ "--i": 2 })}>
          <EmailReveal encoded={encodeEmail(contact.email)} labels={{ reveal: t("revealEmail"), copy: t("copyEmail"), copied: t("copied") }} />
          <ul className="flex flex-wrap justify-center gap-x-7 gap-y-1 text-[16px]">
            <li>
              <a href={contact.linkedin} target="_blank" rel="noopener noreferrer me" className="inline-flex min-h-11 items-center font-semibold text-accent-text">
                {t("linkedin")} <span aria-hidden="true">&nbsp;↗</span>
              </a>
            </li>
            <li>
              <a href={contact.github} target="_blank" rel="noopener noreferrer me" className="inline-flex min-h-11 items-center font-semibold text-accent-text">
                {t("github")} <span aria-hidden="true">&nbsp;↗</span>
              </a>
            </li>
            <li>
              <a href={`/cv/${cv("fileName")}`} download className="inline-flex min-h-11 items-center font-semibold text-accent-text">
                {t("cv")} <span aria-hidden="true">&nbsp;↓</span>
              </a>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
