import Image from "next/image";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getProjectPage } from "@/lib/content";
import { AREA_DOT } from "@/lib/projects";
import { localizedPath } from "@/lib/site";
import { svgSize } from "@/lib/svg";
import type { Project } from "@/lib/types";

/** Miniatura neutra: la captura si existe; si no, el diagrama sobre papel. */
function Thumb({ project, locale, preload }: { project: Project; locale: Locale; preload: boolean }) {
  const shot = project.media[0];
  const diagram = shot ? null : getProjectPage(locale, project.slug)?.diagram;
  return (
    <div className="h-44 overflow-hidden border-b border-line bg-paper">
      {shot ? (
        <Image
          src={shot.src}
          alt={shot.alt}
          width={shot.width}
          height={shot.height}
          sizes="(min-width: 1024px) 370px, (min-width: 640px) 45vw, 90vw"
          className="h-full w-full object-cover object-top"
          {...(preload ? { loading: "eager" as const, fetchPriority: "high" as const } : {})}
        />
      ) : diagram ? (
        <Image
          src={diagram.src}
          alt=""
          aria-hidden="true"
          width={svgSize(diagram.src).width}
          height={svgSize(diagram.src).height}
          unoptimized
          className="h-full w-full object-contain p-4"
        />
      ) : null}
    </div>
  );
}

/** Tarjeta de los primeros del ranking. */
export async function ProjectCard({ project, locale, preload = false }: { project: Project; locale: Locale; preload?: boolean }) {
  const t = await getTranslations({ locale, namespace: "projects" });
  const href = localizedPath(locale, { pathname: "/projects/[slug]", params: { slug: project.slug } });
  const area = project.areas[0];

  return (
    <article data-areas={project.areas.join(" ")} className="card relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
      <Thumb project={project} locale={locale} preload={preload} />
      <div className="flex flex-1 flex-col gap-2 p-5">
        <p className="flex items-center justify-between gap-3 text-xs text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className={`size-1.5 rounded-full ${AREA_DOT[area]}`} />
            {t(`areas.${area}`)}
          </span>
          <span className="font-mono">{t("rank", { rank: project.rank })}</span>
        </p>
        <h3 className="mt-0.5 text-xl font-semibold tracking-tight">
          <a href={href} aria-label={t("readCaseLabel", { title: project.title })} className="no-underline after:absolute after:inset-0 after:content-['']">
            {project.title}
          </a>
        </h3>
        <p className="text-[15px] leading-relaxed text-muted">{project.summary}</p>
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-3">
          <span className="text-[13px] font-medium">{project.badge ?? project.fact.value}</span>
          <span aria-hidden="true" className="shrink-0 text-sm font-semibold text-accent-text">
            {t("readCase")} →
          </span>
        </div>
      </div>
    </article>
  );
}

/** Fila de la lista para el resto del ranking. */
export async function ProjectRow({ project, locale }: { project: Project; locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "projects" });
  const href = localizedPath(locale, { pathname: "/projects/[slug]", params: { slug: project.slug } });
  const area = project.areas[0];

  return (
    <li
      data-areas={project.areas.join(" ")}
      className="relative grid grid-cols-[2.5rem_minmax(0,1fr)] items-center gap-x-4 gap-y-1 border-b border-line px-5 py-4 last:border-0 focus-within:bg-subtle hover:bg-subtle sm:grid-cols-[2.5rem_minmax(0,1fr)_auto]"
    >
      <span className="font-mono text-[13px] text-muted">{project.rank}</span>
      <span className="min-w-0">
        {/* El link cubre toda la fila con ::after; su nombre accesible incluye el texto visible (WCAG 2.5.3). */}
        <a href={href} aria-label={t("readCaseLabel", { title: project.title })} className="block font-semibold no-underline after:absolute after:inset-0 after:content-['']">
          {project.title}
        </a>
        <span className="block text-sm text-muted">{project.summary}</span>
      </span>
      <span className="col-start-2 inline-flex items-center gap-1.5 text-[13px] text-muted sm:col-start-3">
        <span aria-hidden="true" className={`size-1.5 rounded-full ${AREA_DOT[area]}`} />
        {t(`areas.${area}`)}
      </span>
    </li>
  );
}
