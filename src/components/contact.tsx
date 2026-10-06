import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getProfile } from "@/lib/content";
import { encodeEmail } from "@/lib/obfuscate";
import { EmailReveal } from "./email-reveal";

export async function Contact({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "contact" });
  const { contact } = getProfile(locale);

  return (
    <section aria-labelledby="contact" className="defer-render mx-auto max-w-[1240px] px-5 py-14 sm:px-8">
      <div className="halos flex flex-wrap items-end justify-between gap-8 rounded-[2rem] border border-line bg-surface p-8 shadow-card sm:p-11">
        <div className="max-w-[46ch]">
          <h2 id="contact" className="font-display text-4xl font-extrabold tracking-tight">
            {t("title")}
          </h2>
          <p className="mt-2 text-muted">{t("body")}</p>
        </div>
        <div className="flex flex-col gap-4">
          <EmailReveal encoded={encodeEmail(contact.email)} labels={{ reveal: t("revealEmail"), copy: t("copyEmail"), copied: t("copied") }} />
          <ul className="flex flex-wrap gap-x-6 gap-y-1 text-[16px]">
            <li>
              <a href={contact.linkedin} target="_blank" rel="noopener noreferrer me" className="inline-flex min-h-11 items-center font-bold text-accent">
                {t("linkedin")} <span aria-hidden="true">↗</span>
              </a>
            </li>
            <li>
              <a href={contact.github} target="_blank" rel="noopener noreferrer me" className="inline-flex min-h-11 items-center font-bold text-accent">
                {t("github")} <span aria-hidden="true">↗</span>
              </a>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
