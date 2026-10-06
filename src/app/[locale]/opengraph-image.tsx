import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getProfile } from "@/lib/content";
import { OG_SIZE, ogCard } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";

export async function generateImageMetadata({ params }: { params: { locale: Locale } | Promise<{ locale: Locale }> }) {
  // Next 16.3 también la llama sin params al calcular las rutas estáticas de la imagen: solo importa el id.
  const { locale } = (await params) ?? {};
  if (!locale) return [{ id: "card", size: OG_SIZE, contentType }];
  const t = await getTranslations({ locale, namespace: "meta" });
  return [{ id: "card", alt: t("ogAlt"), size: OG_SIZE, contentType }];
}

export default async function Image({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const p = getProfile(locale);
  const nav = await getTranslations({ locale, namespace: "nav" });
  return ogCard({
    brand: `${nav("brand")}/${nav("brandSuffix")}`, eyebrow: p.hero.role, title: p.hero.name, subtitle: p.hero.tagline, footer: p.contact.github.replace("https://", "") });
}
