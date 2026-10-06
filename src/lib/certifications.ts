import type { Locale } from "@/i18n/routing";
import type { CertCategory, CertImages, Certification } from "./types";

export type CertView = {
  id: string;
  name: string;
  issuer: string;
  tier: Certification["tier"];
  issued: string | null;
  expires: string | null;
  hours: number | null;
  verifyUrl: string | null;
  skills: string[];
  alt: string;
  thumb: CertImages[string]["thumb"] | null;
  full: CertImages[string]["full"] | null;
};

export type CertGroup = {
  id: string;
  label: string;
  certifications: CertView[];
  courses: CertView[];
};

const toView = (c: Certification, images: CertImages, locale: Locale): CertView => ({
  id: c.id,
  name: c.name,
  issuer: c.issuer,
  tier: c.tier,
  issued: c.issued,
  expires: c.expires,
  hours: c.hours ?? null,
  // Solo se ofrece "Verificar" cuando el link existe; 'blocked' existe pero bloquea bots.
  verifyUrl: c.verify.status === "missing" ? null : c.verify.url,
  skills: c.skills[locale],
  alt: c.alt[locale],
  thumb: images[c.id]?.thumb ?? null,
  full: images[c.id]?.full ?? null,
});

/** Agrupa por categoría (en su orden) y, dentro, separa certificaciones de cursos por relevancia. */
export function groupCertifications(
  items: Certification[],
  categories: CertCategory[],
  images: CertImages,
  locale: Locale,
  today = new Date().toISOString().slice(0, 10),
): CertGroup[] {
  const visible = items.filter((c) => c.show && c.tier !== "recognition" && !(c.expires && c.expires < today));
  return [...categories]
    .sort((a, b) => a.order - b.order)
    .map((cat) => {
      const inCat = visible.filter((c) => c.category === cat.id).sort((a, b) => a.relevance - b.relevance);
      return {
        id: cat.id,
        label: cat.label[locale],
        certifications: inCat.filter((c) => c.tier === "certification").map((c) => toView(c, images, locale)),
        courses: inCat.filter((c) => c.tier === "course").map((c) => toView(c, images, locale)),
      };
    })
    .filter((g) => g.certifications.length + g.courses.length > 0);
}

export function formatDate(iso: string | null, locale: Locale, style: "month" | "day" = "month") {
  if (!iso) return null;
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(y, (m ?? 1) - 1, d ?? 1));
  return new Intl.DateTimeFormat(locale === "es" ? "es-MX" : "en-US", {
    year: "numeric",
    month: style === "day" ? "long" : "short",
    ...(style === "day" ? { day: "numeric" } : {}),
    timeZone: "UTC",
  }).format(date);
}
