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
  teamNote?: string;
  status?: string;
  src: string[];
};

export type ProjectsFile = { locale: string; projects: Project[] };

export type Achievement = { title: string; detail: string; date: string; evidence: string | null; src: string[] };
export type ExperienceItem = {
  title: string;
  org: string;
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
  hero: { name: string; role: string; tagline: string; headline: string; facts: { label: string; value: string }[] };
  highlights: { big: string; title: string; meta: string; tone: "coral" | "sun" | "mint" | "violet" }[];
  about: { paragraphs: { text: string }[] };
  education: Education[];
  experience: ExperienceItem[];
  achievements: Achievement[];
  skills: { group: string; items: string[] }[];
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
