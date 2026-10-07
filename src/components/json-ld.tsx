import type { Locale } from "@/i18n/routing";
import { getProfile } from "@/lib/content";
import { getSiteUrl, localizedPath } from "@/lib/site";

/** schema.org Person. El correo no se incluye para no exponerlo a bots. */
export function PersonJsonLd({ locale }: { locale: Locale }) {
  const p = getProfile(locale);
  const edu = p.education[0];
  const data = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: p.hero.name,
    url: getSiteUrl() + localizedPath(locale, "/"),
    image: `${getSiteUrl()}/profile/rene-cano-640.webp`,
    description: p.hero.tagline,
    jobTitle: p.hero.role,
    affiliation: { "@type": "CollegeOrUniversity", name: `${edu.institution}, ${edu.campus}` },
    alumniOf: { "@type": "CollegeOrUniversity", name: edu.institution },
    knowsAbout: p.skills.flatMap((s) => s.items),
    sameAs: [p.contact.linkedin, p.contact.github],
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
