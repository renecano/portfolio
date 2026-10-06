import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getProfile, getProjects } from "@/lib/content";
import { OG_SIZE, ogCard } from "@/lib/og";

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
    brand: `${nav("brand")}/${nav("brandSuffix")}`, eyebrow: p.badge ?? p.subtitle, title: p.title, subtitle: p.subtitle, footer: getProfile(locale).hero.name });
}
