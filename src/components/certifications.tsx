import Image from "next/image";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { formatDate, type CertView } from "@/lib/certifications";
import { cssVars } from "@/lib/css-vars";
import { getCertifications } from "@/lib/content";
import { SectionHeading } from "./section-heading";

async function CertCard({ c, locale, index }: { c: CertView; locale: Locale; index: number }) {
  const t = await getTranslations({ locale, namespace: "certifications" });
  return (
    <li style={cssVars({ "--i": Math.min(index, 8) })} className="stagger glow flex min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-surface hover:border-accent-text/60">
      {c.thumb && c.full ? (
        <a href={c.full.src} target="_blank" rel="noopener" aria-label={t("viewFullLabel", { name: c.name })} className="block border-b border-line bg-paper p-2">
          <Image src={c.thumb.src} alt={c.alt} width={c.thumb.width} height={c.thumb.height} sizes="(min-width: 1024px) 360px, (min-width: 640px) 45vw, 100vw" className="h-auto w-full" />
        </a>
      ) : null}
      <div className="flex flex-1 flex-col gap-1 p-4">
        <h4 className="leading-snug font-semibold">{c.name}</h4>
        <p className="text-sm text-muted">{c.issuer}</p>
        {c.issued || c.expires ? (
          <p className="font-mono text-[13px] text-muted">
            {c.issued ? `${t("issued")} ${formatDate(c.issued, locale)}` : ""}
            {c.issued && c.expires ? " · " : ""}
            {c.expires ? `${t("expires")} ${formatDate(c.expires, locale)}` : ""}
          </p>
        ) : null}
        <div className="mt-auto pt-3">
          {c.verifyUrl ? (
            <a
              href={c.verifyUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t("verifyLabel", { name: c.name })}
              className="inline-flex min-h-11 items-center rounded-xl border border-line bg-subtle px-4 text-sm font-semibold no-underline hover:border-accent-text hover:text-accent-text"
            >
              {t("verify")} <span aria-hidden="true">&nbsp;↗</span>
            </a>
          ) : (
            <span className="text-sm text-muted">{t("noVerify")}</span>
          )}
        </div>
      </div>
    </li>
  );
}

async function CourseRow({ c, locale }: { c: CertView; locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "certifications" });
  return (
    <li className="flex items-center gap-4 border-b border-line py-3 last:border-0">
      {c.thumb && c.full ? (
        <a href={c.full.src} target="_blank" rel="noopener" aria-label={t("viewFullLabel", { name: c.name })} className="block w-20 shrink-0 overflow-hidden rounded-lg bg-paper">
          <Image src={c.thumb.src} alt={c.alt} width={c.thumb.width} height={c.thumb.height} sizes="80px" className="h-auto w-full" />
        </a>
      ) : null}
      <div className="min-w-0 flex-1">
        <p className="leading-snug font-medium">{c.name}</p>
        <p className="text-sm text-muted">
          {c.issuer}
          {c.issued ? ` · ${formatDate(c.issued, locale)}` : ""}
          {c.hours ? ` · ${t("hours", { hours: c.hours })}` : ""}
        </p>
      </div>
      {c.verifyUrl ? (
        <a href={c.verifyUrl} target="_blank" rel="noopener noreferrer" aria-label={t("verifyLabel", { name: c.name })} className="shrink-0 text-sm font-medium text-accent-text">
          {t("verify")} <span aria-hidden="true">↗</span>
        </a>
      ) : null}
    </li>
  );
}

export async function Certifications({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "certifications" });
  const groups = getCertifications(locale);

  return (
    <section aria-labelledby="certifications" data-reveal className="band defer-render py-24 sm:py-28">
      <div className="relative mx-auto max-w-[1200px] px-5 sm:px-8">
      <SectionHeading id="certifications" title={t("title")} aside={t("count", { count: groups.reduce((n, g) => n + g.certifications.length, 0) })} />
      <div className="mt-6 flex flex-col gap-12">
        {groups.map((g) => (
          <section key={g.id} aria-labelledby={`cert-${g.id}`}>
            <h3 id={`cert-${g.id}`} className="flex items-center gap-2 text-lg font-semibold"><span aria-hidden="true" className="size-2 rounded-full bg-accent" />
              {g.label}
            </h3>
            {g.certifications.length ? (
              <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {g.certifications.map((c, i) => (
                  <CertCard key={c.id} c={c} locale={locale} index={i} />
                ))}
              </ul>
            ) : null}
            {g.courses.length ? (
              <details className="mt-4 rounded-2xl border border-line bg-surface px-5" open={!g.certifications.length}>
                <summary className="flex min-h-12 cursor-pointer items-center font-semibold">
                  {t("coursesHeading")} ({g.courses.length})
                </summary>
                <ul>
                  {g.courses.map((c) => (
                    <CourseRow key={c.id} c={c} locale={locale} />
                  ))}
                </ul>
              </details>
            ) : null}
          </section>
        ))}
      </div>
      </div>
    </section>
  );
}
