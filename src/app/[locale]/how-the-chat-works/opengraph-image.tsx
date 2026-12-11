import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { loadChatPage } from "@/lib/ai/public-info";
import { CHAT_ENABLED } from "@/lib/chat-flag";
import { getProfile } from "@/lib/content";
import { OG_SIZE, ogCard } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";

export async function generateImageMetadata({ params }: { params: { locale: Locale } | Promise<{ locale: Locale }> }) {
  // Con el chat apagado la página responde 404 y no debe anunciar ninguna imagen Open Graph.
  if (!CHAT_ENABLED) return [];
  // Next 16.3 también la llama sin params al calcular las rutas estáticas de la imagen: solo importa el id.
  const { locale } = (await params) ?? {};
  if (!locale) return [{ id: "card", size: OG_SIZE, contentType }];
  return [{ id: "card", alt: loadChatPage(locale).description, size: OG_SIZE, contentType }];
}

export default async function Image({ params }: { params: Promise<{ locale: Locale }> }) {
  if (!CHAT_ENABLED) notFound();
  const { locale } = await params;
  const page = loadChatPage(locale);
  const t = await getTranslations({ locale, namespace: "chat" });
  const nav = await getTranslations({ locale, namespace: "nav" });
  return ogCard({
    brand: `${nav("brand")}/${nav("brandSuffix")}`,
    eyebrow: t("disclosure"),
    title: page.title,
    subtitle: page.description,
    footer: getProfile(locale).contact.github.replace("https://", ""),
  });
}
