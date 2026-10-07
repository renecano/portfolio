import { getTranslations } from "next-intl/server";
import QRCode from "qrcode";
import type { Locale } from "@/i18n/routing";
import { getProfile } from "@/lib/content";
import { encodeEmail } from "@/lib/obfuscate";
import { BadgeCard } from "./badge-card";
import { BrandSymbolSmall } from "./brand-mark";
import { EmailReveal } from "./email-reveal";

/** QR en SVG generado en el servidor (sin JavaScript en el navegador). */
async function qrDataUri(url: string) {
  const svg = await QRCode.toString(url, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#0f172aff", light: "#ffffffff" } });
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

function CardHeader({ brand, kind }: { brand: string; kind: string }) {
  return (
    <div className="relative flex h-14 items-center justify-between bg-accent px-5 text-on-accent">
      {/* Ranura donde engancha el cordón. */}
      <span aria-hidden="true" className="absolute top-2.5 left-1/2 h-2 w-12 -translate-x-1/2 rounded-full bg-bg/90 shadow-[inset_0_1px_2px_rgba(0,0,0,0.35)]" />
      <span className="inline-flex items-center gap-2 pt-3 font-mono text-[13px] font-medium tracking-tight">
        <BrandSymbolSmall size={16} />
        {brand}
      </span>
      <span className="mt-3 rounded-full border border-white/60 px-2 py-0.5 text-[11px] font-semibold tracking-wide uppercase">{kind}</span>
    </div>
  );
}

const FACE =
  "relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_1px_2px_rgba(15,23,42,0.06),0_24px_48px_-20px_rgba(15,23,42,0.35),0_36px_70px_-30px_rgba(29,78,216,0.4)]";

/** Credencial animada del hero: foto, datos y, al girarla, el contacto. */
export async function ProfileBadge({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "badge" });
  const nav = await getTranslations({ locale, namespace: "nav" });
  const c = await getTranslations({ locale, namespace: "contact" });
  const cv = await getTranslations({ locale, namespace: "cv" });
  const p = getProfile(locale);
  const edu = p.education[0];
  const qr = await qrDataUri(p.contact.linkedin);
  const brand = `${nav("brand")}/${nav("brandSuffix")}`;

  const front = (
    <div className={FACE}>
      <CardHeader brand={brand} kind={t("kind")} />
      <div className="flex flex-col items-center px-6 pt-6 pb-5 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element -- WebP ya optimizados (320/640 px); srcset elige según la densidad de pantalla */}
        <img
          src="/profile/rene-cano-320.webp"
          srcSet="/profile/rene-cano-320.webp 320w, /profile/rene-cano-640.webp 640w"
          sizes="168px"
          alt={t("photoAlt")}
          width={320}
          height={320}
          decoding="async"
          // En móvil queda bajo el pliegue: no compite con el texto del hero.
          fetchPriority="low"
          className="size-42 rounded-xl border border-line bg-white object-cover"
        />
        <p className="mt-5 text-2xl font-semibold tracking-tight">{p.hero.name}</p>
        <p className="mt-1 text-sm leading-snug text-muted">{edu.degree}</p>
        <p className="text-sm leading-snug text-muted">{edu.institution}</p>
        <p className="text-sm leading-snug text-muted">{edu.campus}</p>
        <dl className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-[13px]">
          {p.hero.facts.map((f) => (
            <div key={f.label} className="flex gap-1.5">
              <dt className="text-muted">{f.label}</dt>
              <dd className="m-0 font-semibold">{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="mx-5 border-t border-dashed border-line" />
      <div className="flex flex-col gap-1 px-5 py-4">
        <p className="font-mono text-[11px] font-medium tracking-wider text-muted uppercase">{t("focus")}</p>
        <p className="text-[15px] leading-snug font-medium">{p.hero.headline}</p>
      </div>
      <div className="mt-auto flex items-center justify-between border-t border-line bg-subtle px-5 py-3 font-mono text-[12px] text-muted">
        <span>{p.contact.github.replace("https://", "")}</span>
        <span aria-hidden="true" className="flex h-4 items-end gap-[2px]">
          {[3, 1, 2, 1, 3, 2, 1, 1, 3, 1, 2, 3, 1, 2].map((w, i) => (
            <span key={i} className="h-full bg-muted/60" style={{ width: w }} />
          ))}
        </span>
      </div>
      <div aria-hidden="true" className="badge-sheen pointer-events-none absolute inset-0" />
      <div aria-hidden="true" className="badge-glare pointer-events-none absolute inset-y-0 -right-1/2 -left-1/2" />
    </div>
  );

  const back = (
    <div className={FACE}>
      <CardHeader brand={brand} kind={t("kind")} />
      <div className="flex flex-1 flex-col gap-4 px-5 pt-5 pb-5">
        <p className="text-lg font-semibold tracking-tight">{t("contactTitle")}</p>
        <EmailReveal encoded={encodeEmail(p.contact.email)} labels={{ reveal: c("revealEmail"), copy: c("copyEmail"), copied: c("copied") }} />
        <ul className="flex flex-col text-[15px]">
          <li>
            <a href={p.contact.linkedin} target="_blank" rel="noopener noreferrer me" className="inline-flex min-h-11 items-center gap-1 font-semibold text-accent-text">
              {c("linkedin")} <span aria-hidden="true">↗</span>
            </a>
          </li>
          <li>
            <a href={p.contact.github} target="_blank" rel="noopener noreferrer me" className="inline-flex min-h-11 items-center gap-1 font-semibold text-accent-text">
              {c("github")} <span aria-hidden="true">↗</span>
            </a>
          </li>
          <li>
            <a href={`/cv/${cv("fileName")}`} download className="inline-flex min-h-11 items-center gap-1 font-semibold text-accent-text">
              {t("cv")} <span aria-hidden="true">↓</span>
            </a>
          </li>
        </ul>
        <div className="mt-auto flex items-center gap-4 rounded-xl border border-line bg-white p-3">
          {/* eslint-disable-next-line @next/next/no-img-element -- SVG en data URI generado en el servidor */}
          <img src={qr} alt={t("qrAlt")} width={84} height={84} className="size-21 shrink-0" />
          <p className="text-sm leading-snug text-slate-700">{t("qrCaption")}</p>
        </div>
      </div>
      <div aria-hidden="true" className="badge-sheen pointer-events-none absolute inset-0" />
      <div aria-hidden="true" className="badge-glare pointer-events-none absolute inset-y-0 -right-1/2 -left-1/2" />
    </div>
  );

  return (
    <div className="relative mx-auto -mt-4 w-full max-w-[300px] pt-16 lg:mx-0 lg:-mt-20 lg:ml-auto">
      {/* Resplandor del acento detrás de la credencial. */}
      <div aria-hidden="true" className="badge-aura pointer-events-none absolute -inset-x-16 top-10 -bottom-6 -z-10" />
      <div className="badge-swing relative">
        {/* Cordón y gancho: cuelgan desde arriba y se mueven con la tarjeta. */}
        <div aria-hidden="true" className="absolute -top-16 left-1/2 flex h-[4.75rem] -translate-x-1/2 flex-col items-center">
          <span className="w-5 flex-1 rounded-b-sm border-x border-white/20 bg-accent shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)]" />
          <span className="h-3 w-7 rounded-sm border border-slate-400 bg-linear-to-b from-slate-200 to-slate-400" />
          <span className="h-2.5 w-3 rounded-b-md border-x-2 border-b-2 border-slate-400" />
        </div>
        <BadgeCard front={front} back={back} labels={{ label: t("label"), showBack: t("showBack"), showFront: t("showFront") }} />
      </div>
    </div>
  );
}
