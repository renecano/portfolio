// Base de conocimiento del chat "Habla con René". Se arma solo con el contenido aprobado de
// content/ (perfil, proyectos, casos y certificaciones visibles), en el idioma de cada página.
// No incluye el correo (el chat remite a la sección de contacto) ni los respaldos internos.
import { createHash } from "node:crypto";

const L = {
  es: {
    title: "Base de conocimiento de René Cano",
    intro: "Este documento es todo lo que sabes sobre René. Se genera del contenido publicado en su portafolio.",
    profile: "Perfil",
    name: "Nombre",
    role: "Rol",
    about: "Sobre mí",
    education: "Educación",
    status: "Estado",
    experience: "Experiencia",
    achievements: "Logros",
    skills: "Competencias",
    projects: "Proyectos (ordenados por relevancia)",
    rank: "Lugar en el ranking del portafolio",
    subtitle: "Descripción",
    badge: "Distinción",
    period: "Periodo",
    myRole: "Mi rol",
    summary: "Resumen",
    tags: "Tecnologías",
    links: "Links",
    page: "Página del caso",
    teamNote: "Nota sobre el equipo",
    certifications: "Certificaciones y cursos",
    issuer: "Emisor",
    issued: "Emitida",
    expires: "Vence",
    verify: "Verificación",
    verifyMissing: "sin link de verificación publicado",
    kind: { certification: "Certificación", course: "Curso", recognition: "Reconocimiento" },
    contact: "Contacto",
    contactBody: "El correo está en la sección «Contacto» del sitio (no lo des en el chat; remite a esa sección).",
    site: "Sitio",
    cv: "CV en PDF",
    projectPath: "/es/proyectos/",
  },
  en: {
    title: "René Cano knowledge base",
    intro: "This document is everything you know about René. It is generated from the content published on his portfolio.",
    profile: "Profile",
    name: "Name",
    role: "Role",
    about: "About me",
    education: "Education",
    status: "Status",
    experience: "Experience",
    achievements: "Achievements",
    skills: "Skills",
    projects: "Projects (ordered by relevance)",
    rank: "Rank in the portfolio",
    subtitle: "Description",
    badge: "Distinction",
    period: "Period",
    myRole: "My role",
    summary: "Summary",
    tags: "Technologies",
    links: "Links",
    page: "Case study page",
    teamNote: "Team note",
    certifications: "Certifications and courses",
    issuer: "Issuer",
    issued: "Issued",
    expires: "Expires",
    verify: "Verification",
    verifyMissing: "no verification link published",
    kind: { certification: "Certification", course: "Course", recognition: "Recognition" },
    contact: "Contact",
    contactBody: "The email address is in the site's “Contact” section (don't give it in the chat; point to that section).",
    site: "Site",
    cv: "PDF résumé",
    projectPath: "/en/projects/",
  },
};

const line = (label, value) => (value ? `- ${label}: ${value}` : null);
const join = (parts) => parts.filter((p) => p !== null && p !== undefined).join("\n");

/** Quita imágenes y comentarios del cuerpo MDX y sube un nivel los encabezados. */
function caseBody(body) {
  return body
    .replace(/\r\n?/g, "\n")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/^!\[[^\]]*\]\([^)]*\)\s*$/gm, "")
    .replace(/^## /gm, "#### ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function profileSection(p, t) {
  const exp = p.experience.map((e) =>
    join([`- ${e.title} · ${e.org} (${e.period})`, ...e.bullets.map((b) => `  - ${b.text}`)]),
  );
  return join([
    `## ${t.profile}`,
    line(t.name, p.hero.name),
    line(t.role, p.hero.role),
    p.hero.headline ? `- ${p.hero.headline}` : null,
    `- ${p.hero.tagline}`,
    ...(p.hero.facts ?? []).map((f) => `- ${f.label}: ${f.value}`),
    "",
    `### ${t.about}`,
    p.about.paragraphs.map((x) => x.text).join("\n\n"),
    "",
    `### ${t.education}`,
    ...p.education.map((e) => `- ${e.degree} · ${e.institution}, ${e.campus}. ${t.status}: ${e.status}.`),
    "",
    `### ${t.experience}`,
    ...exp,
    "",
    `### ${t.achievements}`,
    ...p.achievements.map((a) => `- ${a.title}. ${a.detail}`),
    "",
    `### ${t.skills}`,
    ...p.skills.map((s) => `- ${s.group}: ${s.items.join(", ")}`),
  ]);
}

function projectSection(project, page, t) {
  const links = Object.entries(project.links ?? {})
    .filter(([, url]) => typeof url === "string")
    .map(([k, url]) => `${k}: ${url}`)
    .join(" · ");
  return join([
    `### ${project.rank}. ${project.title}`,
    line(t.subtitle, project.subtitle),
    line(t.badge, project.badge),
    line(t.period, project.period),
    line(t.myRole, project.role),
    line(t.summary, project.summary),
    project.fact ? line(project.fact.label, project.fact.value) : null,
    line(t.tags, (page?.data.stack ?? project.tags).join(", ")),
    line(t.links, links),
    line(t.page, `${t.projectPath}${project.slug}`),
    line(t.teamNote, project.teamNote),
    line(t.status, project.status),
    "",
    page ? caseBody(page.body) : null,
  ]);
}

function certSection(certs, locale, t) {
  const items = certs.items
    .filter((c) => c.show)
    .sort((a, b) => (b.issued ?? "").localeCompare(a.issued ?? ""))
    .map((c) =>
      join([
        `- ${t.kind[c.tier] ?? c.tier}: ${c.name}`,
        `  - ${t.issuer}: ${c.issuer}. ${t.issued}: ${c.issued ?? "—"}.${c.expires ? ` ${t.expires}: ${c.expires}.` : ""}`,
        c.skills?.[locale]?.length ? `  - ${c.skills[locale].join(", ")}` : null,
        `  - ${t.verify}: ${c.verify?.url ?? t.verifyMissing}`,
      ]),
    );
  return join([`## ${t.certifications}`, ...items]);
}

/** Devuelve { es, en } con el texto de la base de conocimiento de cada idioma. */
export function buildKnowledge(content) {
  const out = {};
  for (const locale of ["es", "en"]) {
    const t = L[locale];
    const p = content.profile[locale];
    const projects = [...content.projects[locale].projects].sort((a, b) => a.rank - b.rank);
    out[locale] =
      join([
        `# ${t.title}`,
        t.intro,
        "",
        profileSection(p, t),
        "",
        `## ${t.projects}`,
        ...projects.map((pr) => `${projectSection(pr, content.pages[locale][pr.slug], t)}\n`),
        certSection(content.certs, locale, t),
        "",
        `## ${t.contact}`,
        `- ${t.contactBody}`,
        line("LinkedIn", p.contact.linkedin),
        line("GitHub", p.contact.github),
        line(t.cv, `/cv/rene-cano-cv-${locale}.pdf`),
      ]).replace(/\r\n/g, "\n") + "\n";
  }
  return out;
}

/** Versión corta del contenido: cambia cuando cambia cualquier texto de la base. */
export function knowledgeVersion(kb) {
  return createHash("sha256").update(kb.es).update("\0").update(kb.en).digest("hex").slice(0, 12);
}
