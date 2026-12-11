import "server-only";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse as parseYaml } from "yaml";
import certificationsJson from "@content/certifications.json";
import certImagesJson from "@content/generated/cert-images.json";
import profileEn from "@content/profile.en.json";
import profileEs from "@content/profile.es.json";
import projectsEn from "@content/projects.en.json";
import projectsEs from "@content/projects.es.json";
import type { Locale } from "@/i18n/routing";
import { groupCertifications } from "./certifications";
import type { CertCategory, CertImages, Certification, Profile, ProjectPage, ProjectsFile } from "./types";

const profiles: Record<Locale, Profile> = { es: profileEs as Profile, en: profileEn as Profile };
const projects: Record<Locale, ProjectsFile> = { es: projectsEs as ProjectsFile, en: projectsEn as ProjectsFile };

export const getProfile = (locale: Locale) => profiles[locale];
export const getProjects = (locale: Locale) => projects[locale];
export const getProjectSlugs = () => projects.es.projects.map((p) => p.slug);
export const getProject = (locale: Locale, slug: string) => projects[locale].projects.find((p) => p.slug === slug) ?? null;

export function getCertifications(locale: Locale) {
  const items = (certificationsJson.items as Certification[]).filter((c) => c.show);
  const categories = certificationsJson.categories as CertCategory[];
  return groupCertifications(items, categories, certImagesJson as CertImages, locale);
}

export function getCertImage(id: string) {
  return (certImagesJson as CertImages)[id] ?? null;
}

export function splitFrontmatter(raw: string): { data: Record<string, unknown>; body: string } {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) throw new Error("MDX sin frontmatter");
  return { data: parseYaml(m[1]) as Record<string, unknown>, body: m[2] };
}

export function getProjectPage(locale: Locale, slug: string): ProjectPage | null {
  if (!getProjectSlugs().includes(slug)) return null;
  const file = join(process.cwd(), "content", "projects", locale, `${slug}.mdx`);
  if (!existsSync(file)) return null;
  const raw = readFileSync(file, "utf8");
  const { data, body } = splitFrontmatter(raw);
  const d = data as Omit<ProjectPage, "body" | "diagram" | "video"> & { diagram: { src: string; alt: string }; video?: ProjectPage["video"] };
  return {
    slug: d.slug,
    locale: d.locale,
    title: d.title,
    subtitle: d.subtitle,
    badge: d.badge,
    period: d.period,
    role: d.role,
    stack: d.stack,
    links: d.links,
    diagram: { src: d.diagram.src, alt: d.diagram.alt },
    video: d.video ?? null,
    body,
  };
}

/** Vecinos en el orden del ranking, para la navegación anterior/siguiente. */
export function getNeighbors(locale: Locale, slug: string) {
  const list = projects[locale].projects;
  const i = list.findIndex((p) => p.slug === slug);
  return {
    previous: i > 0 ? list[i - 1] : null,
    next: i >= 0 && i < list.length - 1 ? list[i + 1] : null,
  };
}
