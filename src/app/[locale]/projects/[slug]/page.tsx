import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CaseMarkdown } from "@/components/case-markdown";
import { ProjectMedia } from "@/components/project-media";
import { routing, type Locale } from "@/i18n/routing";
import { getFeaturedSlugs, getNeighbors, getProjectPage, getProjects } from "@/lib/content";
import { getSiteUrl, languageAlternates, localizedPath } from "@/lib/site";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => getFeaturedSlugs().map((slug) => ({ locale, slug })));
}

export const dynamicParams = false;

type Params = { locale: Locale; slug: string };

export async function generateMetadata({ params }: PageProps<"/[locale]/projects/[slug]">): Promise<Metadata> {
  const { locale, slug } = (await params) as Params;
  const page = getProjectPage(locale, slug);
  if (!page) return {};
  const card = getProjects(locale).featured.find((p) => p.slug === slug)!;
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
  const card = getProjects(locale).featured.find((p) => p.slug === slug)!;
  const { previous, next } = getNeighbors(locale, slug);
  const home = localizedPath(locale, "/");

  return (
    <main id="main" tabIndex={-1} className="outline-none">
      <article className="mx-auto max-w-[1200px] px-5 pt-10 pb-16 sm:px-8 sm:pt-14">
        <a href={`${home}#projects`} className="font-mono text-sm text-muted no-underline hover:text-accent">
          <span aria-hidden="true">← </span>
          {t("back")}
        </a>
        <header className="mt-8 grid gap-10 lg:grid-cols-[3fr_2fr] lg:items-end">
          <div>
            <p className="font-mono text-[13px] text-accent">{page.badge}</p>
            <h1 className="mt-2 text-[44px] leading-[1.05] font-semibold tracking-[-0.025em] sm:text-[60px]">{page.title}</h1>
            <p className="mt-3 text-xl text-muted">{page.subtitle}</p>
          </div>
          <div>
          <dl className="m-0 border-t border-line-strong text-[15px]">
            <div className="flex justify-between gap-4 border-b border-line py-3">
              <dt className="shrink-0 text-muted">{t("myRole")}</dt>
              <dd className="m-0 text-right">{page.role}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-line py-3">
              <dt className="shrink-0 text-muted">{t("period")}</dt>
              <dd className="m-0 text-right font-mono text-sm">{page.period}</dd>
            </div>
          </dl>
            <div className="flex flex-wrap gap-3 py-4">
              {page.links.demo ? (
                <a href={page.links.demo} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center bg-accent px-4 font-semibold text-accent-ink no-underline">
                  {t("demo")} <span aria-hidden="true">&nbsp;↗</span>
                </a>
              ) : null}
              {page.links.repo ? (
                <a href={page.links.repo} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center border border-ink px-4 font-medium no-underline hover:bg-ink hover:text-bg">
                  {t("repo")} <span aria-hidden="true">&nbsp;↗</span>
                </a>
              ) : null}
              {page.links.original ? (
                <a href={page.links.original} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center border border-line px-4 font-medium no-underline hover:border-ink">
                  {t("original")} <span aria-hidden="true">&nbsp;↗</span>
                </a>
              ) : null}
            </div>
          </div>
        </header>

        {card.media.length ? (
          <figure className="mt-10 border border-line">
            <ProjectMedia media={card.media} diagram={page.diagram} sizes="(min-width: 1200px) 1136px, 100vw" preload />
          </figure>
        ) : null}

        <div className="mt-6 grid gap-12 lg:grid-cols-[1fr_16rem]">
          <CaseMarkdown body={page.body} diagramAlt={page.diagram.alt} openDiagramLabel={t("openDiagram")} />
          <aside aria-labelledby="stack-title" className="lg:pt-14">
            <h2 id="stack-title" className="font-mono text-sm tracking-[0.06em] text-muted uppercase">
              {t("stack")}
            </h2>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {page.stack.map((s) => (
                <li key={s} className="bg-chip px-2 py-1 font-mono text-xs">
                  {s}
                </li>
              ))}
            </ul>
          </aside>
        </div>

        <nav aria-label={t("back")} className="mt-16 grid gap-4 border-t border-line-strong pt-6 sm:grid-cols-2">
          {previous ? (
            <a href={localizedPath(locale, { pathname: "/projects/[slug]", params: { slug: previous.slug } })} className="flex flex-col border border-line p-4 no-underline hover:border-ink">
              <span className="font-mono text-xs text-muted">← {t("previous")}</span>
              <span className="mt-1 font-semibold">{previous.title}</span>
            </a>
          ) : (
            <span />
          )}
          {next ? (
            <a href={localizedPath(locale, { pathname: "/projects/[slug]", params: { slug: next.slug } })} className="flex flex-col border border-line p-4 text-right no-underline hover:border-ink">
              <span className="font-mono text-xs text-muted">{t("next")} →</span>
              <span className="mt-1 font-semibold">{next.title}</span>
            </a>
          ) : null}
        </nav>
      </article>
    </main>
  );
}
