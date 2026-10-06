import Image from "next/image";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getProjectPage } from "@/lib/content";
import { coverTone } from "@/lib/projects";
import { localizedPath } from "@/lib/site";
import { svgSize } from "@/lib/svg";
import type { Project } from "@/lib/types";

/** Portada: degradado por ranking con la captura (o el diagrama) flotando encima. */
function Cover({ project, locale, preload }: { project: Project; locale: Locale; preload: boolean }) {
  const shot = project.media[0];
  const diagram = shot ? null : getProjectPage(locale, project.slug)?.diagram;
  return (
    <div className={`relative h-52 overflow-hidden bg-gradient-to-br ${coverTone(project.rank)} px-5 pt-6`}>
      <div className="relative h-full overflow-hidden rounded-t-xl bg-paper shadow-[0_20px_40px_-12px_rgba(0,0,0,0.55)]">
        {shot ? (
          <Image
            src={shot.src}
            alt={shot.alt}
            width={shot.width}
            height={shot.height}
            sizes="(min-width: 1024px) 380px, (min-width: 640px) 45vw, 90vw"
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
            className="h-full w-full object-contain p-3"
          />
        ) : null}
      </div>
    </div>
  );
}

export async function ProjectCard({ project, locale, preload = false }: { project: Project; locale: Locale; preload?: boolean }) {
  const t = await getTranslations({ locale, namespace: "projects" });
  const href = localizedPath(locale, { pathname: "/projects/[slug]", params: { slug: project.slug } });
  const rankLabel = t("rank", { rank: project.rank });

  if (project.size === "compact") {
    return (
      <article
        data-areas={project.areas.join(" ")}
        className="lift group relative flex flex-col gap-2.5 overflow-hidden rounded-2xl border border-line bg-surface p-5 shadow-soft hover:border-accent"
      >
        <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${coverTone(project.rank)}`} />
        <p className="flex items-center justify-between gap-2 font-mono text-xs text-muted">
          <span>{rankLabel}</span>
          {project.badge ? <span className="rounded-full bg-chip px-2 py-0.5 font-sans font-bold text-chip-ink">{project.badge}</span> : null}
        </p>
        <h3 className="font-display text-xl leading-snug font-bold tracking-tight">
          <a href={href} className="no-underline after:absolute after:inset-0 after:content-['']">
            {project.title}
          </a>
        </h3>
        <p className="text-[15px] text-muted">{project.summary}</p>
        <ul className="mt-auto flex flex-wrap gap-1.5 pt-1">
          {project.tags.slice(0, 3).map((tag) => (
            <li key={tag} className="rounded-full bg-chip px-2.5 py-0.5 text-xs font-bold text-chip-ink">
              {tag}
            </li>
          ))}
        </ul>
      </article>
    );
  }

  return (
    <article
      data-areas={project.areas.join(" ")}
      className="lift group relative flex min-w-0 flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-card hover:border-accent"
    >
      <Cover project={project} locale={locale} preload={preload} />
      <span className="absolute top-4 left-4 rounded-full bg-night/70 px-3 py-1 text-xs font-bold text-white backdrop-blur-sm">{rankLabel}</span>
      {project.badge ? (
        <span className="absolute top-4 right-4 max-w-[calc(100%-7.5rem)] rounded-2xl bg-white px-3 py-1 text-right text-xs leading-snug font-bold text-night shadow-soft">{project.badge}</span>
      ) : null}
      <div className="flex flex-1 flex-col gap-3 p-6">
        <h3 className="font-display text-2xl leading-tight font-bold tracking-tight">
          <a href={href} aria-label={t("readCaseLabel", { title: project.title })} className="no-underline after:absolute after:inset-0 after:content-['']">
            {project.title}
          </a>
        </h3>
        <p className="font-semibold text-muted">{project.subtitle}</p>
        <p className="text-[15px] leading-relaxed">{project.summary}</p>
        <div className="mt-auto flex flex-col gap-4 pt-2">
          <div className="rounded-2xl bg-surface-2 px-4 py-3">
            <div className="font-mono text-[11px] tracking-[0.08em] text-muted uppercase">{project.fact.label}</div>
            <div className="mt-0.5 font-display text-lg font-bold">{project.fact.value}</div>
          </div>
          <ul className="flex flex-wrap gap-1.5">
            {project.tags.slice(0, 4).map((tag) => (
              <li key={tag} className="rounded-full bg-chip px-2.5 py-1 text-xs font-bold text-chip-ink">
                {tag}
              </li>
            ))}
          </ul>
          <span aria-hidden="true" className="text-sm font-bold text-accent">
            {t("readCase")} →
          </span>
        </div>
      </div>
    </article>
  );
}
