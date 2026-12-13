import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CaseMarkdown } from "@/components/case-markdown";
import { ProjectMedia } from "@/components/project-media";
import { ProjectVideo } from "@/components/project-video";
import { routing, type Locale } from "@/i18n/routing";
import { getProjectSlugs, getNeighbors, getProjectPage, getProjects } from "@/lib/content";
import { getSiteUrl, languageAlternates, localizedPath } from "@/lib/site";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => getProjectSlugs().map((slug) => ({ locale, slug })));
}

export const dynamicParams = false;

type Params = { locale: Locale; slug: string };

export async function generateMetadata({ params }: PageProps<"/[locale]/projects/[slug]">): Promise<Metadata> {
  const { locale, slug } = (await params) as Params;
  const page = getProjectPage(locale, slug);
  if (!page) return {};
  const card = getProjects(locale).projects.find((p) => p.slug === slug)!;
  const href = { pathname: "/projects/[slug]", params: { slug } } as const;
  return {
    title: page.title,
    description: card.summary,
    alternates: { canonical: getSiteUrl() + localizedPath(locale, href), languages: languageAlternates(href) },
    openGraph: { type: "article", title: `${page.title}: ${page.subtitle}`, description: card.summary, url: localizedPath(locale, href) },
  };
}

export default async function ProjectPage({ params }: PageProps<"/[locale]/projects/[slug]">) {
  const { locale, slug } = (await params) as Params;
  setRequestLocale(locale);
  const page = getProjectPage(locale, slug);
  if (!page) notFound();
  const t = await getTranslations({ locale, namespace: "projects" });
  const card = getProjects(locale).projects.find((p) => p.slug === slug)!;
  const { previous, next } = getNeighbors(locale, slug);
  const home = localizedPath(locale, "/");

  return (
    <main id="main" tabIndex={-1} className="outline-none">
      <article>
        <header className="border-b border-line bg-surface">
          <div className="mx-auto max-w-[1200px] px-5 pt-6 pb-10 sm:px-8">
            <a href={`${home}#projects`} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-muted no-underline hover:text-ink">
              <span aria-hidden="true">←</span>
              {t("back")}
            </a>
            <div className="mt-6 grid gap-8 lg:grid-cols-[1.6fr_1fr] lg:items-end">
              <div>
                <p className="flex flex-wrap items-center gap-2 text-[13px] text-muted">
                  <span className="font-mono">{t("rank", { rank: card.rank })}</span>
                  {page.badge ? <span className="rounded-full bg-accent-soft px-2.5 py-0.5 font-medium text-accent-text">{page.badge}</span> : null}
                </p>
                <h1 className="mt-3 text-4xl leading-tight font-semibold tracking-[-0.03em] sm:text-5xl">{page.title}</h1>
                <p className="mt-3 max-w-[52ch] text-lg text-muted">{page.subtitle}</p>
              </div>
              <div className="rounded-2xl border border-line bg-bg p-5">
                <dl className="m-0 text-[15px]">
                  <div className="flex justify-between gap-4 border-b border-line pb-3">
                    <dt className="shrink-0 text-muted">{t("myRole")}</dt>
                    <dd className="m-0 text-right font-medium">{page.role}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-3">
                    <dt className="shrink-0 text-muted">{t("period")}</dt>
                    <dd className="m-0 text-right font-mono text-sm">{page.period}</dd>
                  </div>
                </dl>
                <div className="mt-1 flex flex-wrap gap-2">
                  {page.links.demo ? (
                    <a href={page.links.demo} target="_blank" rel="noopener noreferrer" className="btn-glow inline-flex min-h-11 items-center rounded-lg bg-accent px-4 font-semibold text-on-accent no-underline hover:bg-accent-hover">
                      {t("demo")} <span aria-hidden="true">&nbsp;↗</span>
                    </a>
                  ) : null}
                  {page.links.repo ? (
                    <a href={page.links.repo} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-lg border border-line bg-surface px-4 font-semibold no-underline hover:border-ink/40">
                      {t("repo")} <span aria-hidden="true">&nbsp;↗</span>
                    </a>
                  ) : (
                    <span className="inline-flex min-h-11 items-center text-sm text-muted">{t("privateRepo")}</span>
                  )}
                  {page.links.original ? (
                    <a href={page.links.original} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-lg border border-line bg-surface px-4 font-semibold no-underline hover:border-ink/40">
                      {t("original")} <span aria-hidden="true">&nbsp;↗</span>
                    </a>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-[1200px] px-5 pb-16 sm:px-8">
          {card.media.length ? (
            <figure className="mt-8 overflow-hidden rounded-2xl border border-line bg-paper shadow-card">
              <ProjectMedia media={card.media} diagram={page.diagram} sizes="(min-width: 1200px) 1136px, 100vw" preload />
            </figure>
          ) : null}

          {page.video ? <ProjectVideo video={page.video} labels={{ play: t("playVideo", { title: page.title }), watchOnYouTube: t("watchOnYouTube"), youtubeNote: t("youtubeNote") }} /> : null}

          <div className="mt-4 grid gap-10 lg:grid-cols-[1fr_17rem]">
            <div className="min-w-0">
              <CaseMarkdown
                body={page.body}
                diagramAlt={page.diagram.alt}
                openDiagramLabel={t("openDiagram")}
                diagramLabels={{ hint: t("diagramHint"), from: t("diagramFrom"), to: t("diagramTo"), none: t("diagramNone") }}
              />
              {card.media.length > 1 ? (
                <ul aria-label={t("gallery")} className="mt-10 grid gap-4 sm:grid-cols-2">
                  {card.media.slice(1).map((m) => (
                    <li key={m.src}>
                      <a href={m.src} target="_blank" rel="noopener" className="block overflow-hidden rounded-2xl border border-line bg-paper shadow-card">
                        <Image
                          src={m.src}
                          alt={m.alt}
                          width={m.width}
                          height={m.height}
                          // WebP ya optimizados (scripts/projects/build-media.mjs) y con carga diferida al final
                          // de la página: se sirven tal cual, sin variantes del optimizador.
                          unoptimized
                          loading="lazy"
                          className={`w-full ${m.height > m.width ? "h-72 object-contain sm:h-80" : "h-auto"}`}
                        />
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
            <aside aria-labelledby="stack-title" className="lg:pt-14">
              <div className="rounded-2xl border border-line bg-surface p-5 shadow-card lg:sticky lg:top-24">
                <h2 id="stack-title" className="text-lg font-semibold">
                  {t("stack")}
                </h2>
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {page.stack.map((s) => (
                    <li key={s} className="rounded-md bg-subtle px-2 py-1 text-xs font-medium text-ink">
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>

          <nav aria-label={t("back")} className="mt-16 grid gap-4 sm:grid-cols-2">
            {previous ? (
              <a
                href={localizedPath(locale, { pathname: "/projects/[slug]", params: { slug: previous.slug } })}
                className="card flex flex-col rounded-2xl border border-line bg-surface p-5 no-underline shadow-card hover:border-ink/40"
              >
                <span className="font-mono text-xs text-muted">← {t("previous")}</span>
                <span className="mt-1 text-lg font-semibold">{previous.title}</span>
              </a>
            ) : (
              <span />
            )}
            {next ? (
              <a
                href={localizedPath(locale, { pathname: "/projects/[slug]", params: { slug: next.slug } })}
                className="card flex flex-col rounded-2xl border border-line bg-surface p-5 text-right no-underline shadow-card hover:border-ink/40"
              >
                <span className="font-mono text-xs text-muted">{t("next")} →</span>
                <span className="mt-1 text-lg font-semibold">{next.title}</span>
              </a>
            ) : null}
          </nav>
        </div>
      </article>
    </main>
  );
}
