import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CaseMarkdown } from "@/components/case-markdown";
import type { Locale } from "@/i18n/routing";
import { CHAT_ENABLED } from "@/lib/chat-flag";
import { loadChatPage } from "@/lib/ai/public-info";
import { getSiteUrl, languageAlternates, localizedPath } from "@/lib/site";

const HREF = { pathname: "/how-the-chat-works", params: {} } as const;

export async function generateMetadata({ params }: PageProps<"/[locale]/how-the-chat-works">): Promise<Metadata> {
  if (!CHAT_ENABLED) return {};
  const { locale } = (await params) as { locale: Locale };
  const page = loadChatPage(locale);
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: getSiteUrl() + localizedPath(locale, HREF), languages: languageAlternates(HREF) },
    openGraph: { title: page.title, description: page.description, url: localizedPath(locale, HREF) },
  };
}

export default async function HowTheChatWorksPage({ params }: PageProps<"/[locale]/how-the-chat-works">) {
  if (!CHAT_ENABLED) notFound();
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const page = loadChatPage(locale);
  const t = await getTranslations({ locale, namespace: "chat" });
  const home = localizedPath(locale, "/");

  return (
    <main id="main" tabIndex={-1} className="outline-none">
      <article>
        <header className="border-b border-line bg-surface">
          <div className="mx-auto max-w-[1200px] px-5 pt-6 pb-10 sm:px-8">
            <a href={`${home}#chat`} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-muted no-underline hover:text-ink">
              <span aria-hidden="true">←</span>
              {t("backToChat")}
            </a>
            <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent-soft px-2.5 py-0.5 text-[13px] font-medium text-accent-text">{t("disclosure")}</p>
            <h1 className="mt-3 max-w-[24ch] text-4xl leading-tight font-semibold tracking-[-0.03em] sm:text-5xl">{page.title}</h1>
          </div>
        </header>
        <div className="mx-auto max-w-[1200px] px-5 pb-16 sm:px-8">
          <div className="max-w-[72ch] min-w-0">
            <CaseMarkdown body={page.body} diagramAlt="" openDiagramLabel="" />
          </div>
        </div>
      </article>
    </main>
  );
}
