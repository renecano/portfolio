import { LOCALES, PATHNAMES } from "@/i18n/pathnames";

type L = (typeof LOCALES)[number];

// Cada entrada: la ruta interna (la de app/) y su versión pública por idioma.
const templates = Object.entries(PATHNAMES).map(([internal, v]) => ({
  internal,
  ...(typeof v === "string" ? { es: v, en: v } : v),
}));

function toRegex(template: string) {
  const names: string[] = [];
  const source = template.replace(/\[([^\]]+)\]/g, (_, n) => (names.push(n), "([^/]+)"));
  return { re: new RegExp(`^${source}$`), names };
}

/**
 * Traduce una ruta pública de un idioma al otro: /es/proyectos/x → /en/projects/x.
 * Acepta también la ruta interna (/es/projects/x), que es la que ve usePathname cuando el proxy
 * reescribió la URL. Conserva el hash; si no coincide ninguna plantilla, va al inicio del otro idioma.
 */
export function switchLocalePath(pathname: string, to: L): string {
  const [path, hash = ""] = pathname.split("#");
  const m = path.match(/^\/(es|en)(\/.*)?$/);
  if (!m) return `/${to}`;
  const from = m[1] as L;
  const rest = m[2] && m[2] !== "/" ? m[2].replace(/\/$/, "") : "/";
  for (const t of templates) {
    let names: string[] = [];
    let hit: RegExpMatchArray | null = null;
    for (const source of [t[from], t.internal]) {
      const compiled = toRegex(source);
      hit = rest.match(compiled.re);
      if (hit) {
        names = compiled.names;
        break;
      }
    }
    if (!hit) continue;
    let target: string = t[to];
    names.forEach((n, i) => (target = target.replace(`[${n}]`, hit[i + 1])));
    return `/${to}${target === "/" ? "" : target}${hash ? `#${hash}` : ""}`;
  }
  return `/${to}`;
}
