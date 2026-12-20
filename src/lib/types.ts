export type Bilingual<T = string> = { es: T; en: T };

export type Media = { type: "image"; src: string; width: number; height: number; alt: string };

export type ProjectVideo = ({ src: string; youtube?: never } | { youtube: string; src?: never }) & {
  poster: string;
  width: number;
  height: number;
  alt: string;
  captions?: { src: string; lang: string; label: string };
};

export type Links = { demo: string | null; repo: string | null; original?: string | null };

export type Area = "ia-ml" | "full-stack" | "data" | "hackathon" | "systems";

export type Project = {
  slug: string;
  rank: number;
  size: "large" | "compact";
  areas: Area[];
  title: string;
  subtitle: string;
  badge: string | null;
  period: string;
  role: string;
  summary: string;
  fact: { label: string; value: string };
  tags: string[];
  media: Media[];
  links: Links;
  /** Texto de la portada, sin nombres que el visitante no conoce; la página del proyecto usa los campos normales. */
  card?: { title?: string; summary?: string; badge?: string };
  teamNote?: string;
  status?: string;
  src: string[];
};

export type ProjectsFile = { locale: string; projects: Project[] };

export type Achievement = { title: string; detail: string; date: string; evidence: string | null; src: string[] };
export type ExperienceItem = {
  title: string;
  org: string;
  /** Para quién fue, en palabras llanas (portada); org sigue en el CV. */
  context: string;
  period: string;
  projectSlug: string | null;
  bullets: { text: string; src: string[] }[];
  src: string[];
};
export type Education = {
  institution: string;
  campus: string;
  degree: string;
  start: string | null;
  end: string | null;
  status: string;
  src: string[];
};

export type Profile = {
  locale: string;
  meta: { title: string; description: string };
  /** school y work son las dos líneas de la portada; role y tagline siguen en el CV, el chat y la imagen OG. */
  hero: { name: string; role: string; tagline: string; school: string; work: string; headline: string; facts: { label: string; value: string }[] };
  /** Premios de la portada; projectSlug enlaza la tarjeta con su proyecto (y su imagen). */
  highlights: { big: string; title: string; meta: string; when: string; projectSlug: string | null }[];
  about: { paragraphs: { text: string }[] };
  education: Education[];
  experience: ExperienceItem[];
  achievements: Achievement[];
  skills: { group: string; items: string[]; src?: string[] }[];
  /** bar: ancho de la barra de nivel, en %. */
  languages: { items: { name: string; level: string; hello: string; bar: number }[] };
  certificationsIntro: { text: string };
  contact: { email: string; linkedin: string; github: string };
};

export type CertCategory = { id: string; order: number; label: Bilingual };
export type Certification = {
  id: string;
  name: string;
  issuer: string;
  tier: "certification" | "course" | "recognition";
  category: string | null;
  relevance: number;
  issued: string | null;
  expires: string | null;
  hours?: number;
  credentialId: string | null;
  verify: { url: string | null; status: "ok" | "blocked" | "missing" };
  skills: Bilingual<string[]>;
  alt: Bilingual;
  show: boolean;
};
export type CertImage = { src: string; width: number; height: number };
export type CertImages = Record<string, { full: CertImage; thumb: CertImage }>;

export type ProjectPage = {
  slug: string;
  locale: string;
  title: string;
  subtitle: string;
  badge: string;
  period: string;
  role: string;
  stack: string[];
  links: Links;
  diagram: { src: string; alt: string };
  video: ProjectVideo | null;
  body: string;
};
