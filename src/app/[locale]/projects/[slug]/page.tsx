import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CaseMarkdown } from "@/components/case-markdown";
import { ProjectMedia } from "@/components/project-media";
import { routing, type Locale } from "@/i18n/routing";
import { getProjectSlugs, getNeighbors, getProjectPage, getProjects } from "@/lib/content";
import { coverTone } from "@/lib/projects";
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
        <header className={`relative overflow-hidden bg-gradient-to-br ${coverTone(card.rank)}`}>
          <div className="relative mx-auto max-w-[1240px] px-5 pt-8 pb-14 sm:px-8 sm:pt-10">
            <a href={`${home}#projects`} className="inline-flex min-h-11 items-center gap-1 rounded-xl bg-white/15 px-3 text-sm font-bold text-white no-underline backdrop-blur-sm hover:bg-white/25">
              <span aria-hidden="true">←</span>
              {t("back")}
            </a>
            <div className="mt-8 grid gap-8 lg:grid-cols-[1.6fr_1fr] lg:items-end">
              <div className="text-white">
                <p className="flex flex-wrap items-center gap-2 text-sm font-bold">
                  <span className="rounded-full bg-night/60 px-3 py-1 backdrop-blur-sm">{t("rank", { rank: card.rank })}</span>
                  {page.badge ? <span className="rounded-full bg-white px-3 py-1 text-night">{page.badge}</span> : null}
                </p>
                <h1 className="mt-4 font-display text-5xl leading-none font-extrabold tracking-[-0.035em] sm:text-7xl">{page.title}</h1>
                <p className="mt-4 max-w-[46ch] text-xl font-semibold text-white">{page.subtitle}</p>
              </div>
              <div className="rounded-3xl border border-line bg-surface p-6 text-ink shadow-card">
                <dl className="m-0 text-[15px]">
                  <div className="flex justify-between gap-4 border-b border-line pb-3">
                    <dt className="shrink-0 text-muted">{t("myRole")}</dt>
                    <dd className="m-0 text-right font-semibold">{page.role}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-3">
                    <dt className="shrink-0 text-muted">{t("period")}</dt>
                    <dd className="m-0 text-right font-mono text-sm">{page.period}</dd>
                  </div>
                </dl>
                <div className="mt-2 flex flex-wrap gap-2.5">
                  {page.links.demo ? (
                    <a href={page.links.demo} target="_blank" rel="noopener noreferrer" className="bg-brand inline-flex min-h-11 items-center rounded-xl px-4 font-bold text-white no-underline shadow-glow">
                      {t("demo")} <span aria-hidden="true">&nbsp;↗</span>
                    </a>
                  ) : null}
                  {page.links.repo ? (
                    <a href={page.links.repo} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-xl border border-line bg-surface-2 px-4 font-bold no-underline hover:border-accent">
                      {t("repo")} <span aria-hidden="true">&nbsp;↗</span>
                    </a>
                  ) : (
                    <span className="inline-flex min-h-11 items-center text-sm text-muted">{t("privateRepo")}</span>
                  )}
                  {page.links.original ? (
                    <a href={page.links.original} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-xl border border-line px-4 font-bold no-underline hover:border-accent">
                      {t("original")} <span aria-hidden="true">&nbsp;↗</span>
                    </a>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-[1240px] px-5 pb-16 sm:px-8">
          {card.media.length ? (
            <figure className="-mt-6 overflow-hidden rounded-3xl border border-line bg-paper shadow-card">
              <ProjectMedia media={card.media} diagram={page.diagram} sizes="(min-width: 1240px) 1176px, 100vw" preload />
            </figure>
          ) : null}

          <div className="mt-4 grid gap-10 lg:grid-cols-[1fr_17rem]">
            <CaseMarkdown body={page.body} diagramAlt={page.diagram.alt} openDiagramLabel={t("openDiagram")} />
            <aside aria-labelledby="stack-title" className="lg:pt-14">
              <div className="rounded-3xl border border-line bg-surface p-5 shadow-soft lg:sticky lg:top-24">
                <h2 id="stack-title" className="font-display text-lg font-bold">
                  {t("stack")}
                </h2>
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {page.stack.map((s) => (
                    <li key={s} className="rounded-full bg-chip px-2.5 py-1 text-xs font-bold text-chip-ink">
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
                className="lift flex flex-col rounded-2xl border border-line bg-surface p-5 no-underline shadow-soft hover:border-accent"
              >
                <span className="font-mono text-xs text-muted">← {t("previous")}</span>
                <span className="mt-1 font-display text-lg font-bold">{previous.title}</span>
              </a>
            ) : (
              <span />
            )}
            {next ? (
              <a
                href={localizedPath(locale, { pathname: "/projects/[slug]", params: { slug: next.slug } })}
                className="lift flex flex-col rounded-2xl border border-line bg-surface p-5 text-right no-underline shadow-soft hover:border-accent"
              >
                <span className="font-mono text-xs text-muted">{t("next")} →</span>
                <span className="mt-1 font-display text-lg font-bold">{next.title}</span>
              </a>
            ) : null}
          </nav>
        </div>
      </article>
    </main>
  );
}
