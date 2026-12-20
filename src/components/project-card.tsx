import Image from "next/image";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { cssVars } from "@/lib/css-vars";
import { getProjectPage } from "@/lib/content";
import { AREA_DOT } from "@/lib/projects";
import { localizedPath } from "@/lib/site";
import { svgSize } from "@/lib/svg";
import { shortTitle } from "@/lib/tech-map";
import type { Project } from "@/lib/types";

/** Tarjeta del mosaico de la portada: imagen arriba y el texto con aire debajo. */
export async function ProjectCard({ project, locale, index }: { project: Project; locale: Locale; index: number }) {
  const t = await getTranslations({ locale, namespace: "projects" });
  const href = localizedPath(locale, { pathname: "/projects/[slug]", params: { slug: project.slug } });
  const shot = project.media[0];
  const diagram = shot ? null : getProjectPage(locale, project.slug)?.diagram;
  const title = shortTitle(project);
  const area = project.areas[0];

  return (
    <article
      data-areas={project.areas.join(" ")}
      style={cssVars({ "--i": index })}
      className="bento-card glow tilt relative flex min-w-0 flex-col overflow-hidden rounded-[20px] border border-line bg-surface hover:border-accent-text/60"
    >
      <div className="bento-im relative aspect-video overflow-hidden lg:aspect-auto lg:min-h-[200px] lg:flex-1" style={{ background: shot ? "#0b0e16" : undefined }}>
        {shot ? (
          <Image
            src={shot.src}
            alt={shot.alt}
            fill
            sizes={index === 0 ? "(min-width: 1024px) 760px, 100vw" : "(min-width: 1024px) 380px, 100vw"}
            className="object-cover object-top"
          />
        ) : diagram ? (
          <Image src={diagram.src} alt="" aria-hidden="true" width={svgSize(diagram.src).width} height={svgSize(diagram.src).height} unoptimized className="absolute inset-0 size-full bg-paper object-contain p-4" />
        ) : null}
        <span aria-hidden="true" className="bento-go absolute top-4 right-4 z-2 grid size-11 place-items-center rounded-full" style={{ background: "#fff", color: "#0b0e16" }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </span>
      </div>
      <div className="bento-text flex flex-col gap-2 p-5 sm:p-6">
        <p className="inline-flex items-center gap-1.5 text-xs text-muted">
          <span aria-hidden="true" className={`size-1.5 rounded-full ${AREA_DOT[area]}`} />
          {t(`areas.${area}`)}
        </p>
        <h3 className={`font-semibold tracking-[-0.02em] ${index === 0 ? "text-[30px] leading-tight" : "text-[21px]"}`}>
          <a href={href} aria-label={t("readCaseLabel", { title })} className="no-underline after:absolute after:inset-0 after:z-4 after:content-['']">
            {title}
          </a>
        </h3>
        <p className="max-w-[38rem] text-[15px] leading-relaxed text-muted">{project.card?.summary ?? project.summary}</p>
        {project.card?.badge ?? project.badge ? (
          <p className="mt-1.5 self-start rounded-full bg-accent-soft px-3 py-1 text-[12.5px] font-medium text-accent-text">{project.card?.badge ?? project.badge}</p>
        ) : null}
      </div>
    </article>
  );
}

/** Fila de la lista para el resto del ranking. */
export async function ProjectRow({ project, locale, index }: { project: Project; locale: Locale; index: number }) {
  const t = await getTranslations({ locale, namespace: "projects" });
  const href = localizedPath(locale, { pathname: "/projects/[slug]", params: { slug: project.slug } });
  const area = project.areas[0];

  return (
    <li
      data-areas={project.areas.join(" ")}
      style={cssVars({ "--i": Math.min(index, 10) })}
      className="stagger group relative grid grid-cols-[2.5rem_minmax(0,1fr)] items-center gap-x-4 gap-y-1 border-b border-line px-5 py-4 last:border-0 focus-within:bg-subtle hover:bg-subtle sm:grid-cols-[2.5rem_minmax(0,1fr)_auto_1.5rem]"
    >
      <span className="font-mono text-[13px] text-muted">{project.rank}</span>
      <span className="min-w-0">
        {/* El link cubre toda la fila con ::after; su nombre accesible incluye el texto visible (WCAG 2.5.3). */}
        <a href={href} aria-label={t("readCaseLabel", { title: shortTitle(project) })} className="block font-semibold no-underline after:absolute after:inset-0 after:content-['']">
          {shortTitle(project)}
        </a>
        <span className="block text-sm text-muted">{project.card?.summary ?? project.summary}</span>
      </span>
      <span className="col-start-2 inline-flex items-center gap-1.5 text-[13px] text-muted sm:col-start-3">
        <span aria-hidden="true" className={`size-1.5 rounded-full ${AREA_DOT[area]}`} />
        {t(`areas.${area}`)}
      </span>
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="hidden text-accent-text transition-transform group-hover:translate-x-1 sm:block">
        <path d="M5 12h14M13 6l6 6-6 6" />
      </svg>
    </li>
  );
}
