import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getProfile, getProjects } from "@/lib/content";
import { OG_SIZE, ogCard, type OgTitleImage } from "@/lib/og";

// Proyectos cuyo nombre va como logo y no como texto en las imágenes (Croquis: logotipo de su sitio público).
const TITLE_LOGOS: Record<string, { file: string; width: number; height: number }> = {
  croquis: { file: "croquis-logotipo-sobre-claro.svg", width: 570, height: 140 },
};

async function titleLogo(slug: string): Promise<OgTitleImage | undefined> {
  const logo = TITLE_LOGOS[slug];
  if (!logo) return undefined;
  const svg = await readFile(join(process.cwd(), "assets", "brand", logo.file));
  return { src: `data:image/svg+xml;base64,${svg.toString("base64")}`, width: logo.width, height: logo.height };
}

export const size = OG_SIZE;
export const contentType = "image/png";

export async function generateImageMetadata({ params }: { params: { locale: Locale; slug: string } | Promise<{ locale: Locale; slug: string }> }) {
  // Next 16.3 también la llama sin params al calcular las rutas estáticas de la imagen: solo importa el id.
  const { locale, slug } = (await params) ?? {};
  if (!locale) return [{ id: "card", size: OG_SIZE, contentType }];
  const p = getProjects(locale).projects.find((x) => x.slug === slug);
  return [{ id: "card", alt: p ? `${p.title}: ${p.subtitle}` : "", size: OG_SIZE, contentType }];
}

export default async function Image({ params }: { params: Promise<{ locale: Locale; slug: string }> }) {
  const { locale, slug } = await params;
  const p = getProjects(locale).projects.find((x) => x.slug === slug)!;
  const nav = await getTranslations({ locale, namespace: "nav" });
  return ogCard({
    brand: `${nav("brand")}/${nav("brandSuffix")}`, eyebrow: p.badge ?? p.subtitle, title: p.title, subtitle: p.subtitle, footer: getProfile(locale).hero.name, titleImage: await titleLogo(slug) });
}
