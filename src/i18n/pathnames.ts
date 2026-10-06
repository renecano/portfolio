// Rutas localizadas. Datos puros: los usan el router de next-intl (servidor/proxy) y el
// selector de idioma del cliente sin cargar next-intl en el navegador.
export const LOCALES = ["es", "en"] as const;
export const DEFAULT_LOCALE = "es";
export const LOCALE_COOKIE = { name: "NEXT_LOCALE", maxAge: 60 * 60 * 24 * 365 } as const;

export const PATHNAMES = {
  "/": "/",
  "/projects/[slug]": { es: "/proyectos/[slug]", en: "/projects/[slug]" },
  "/how-the-chat-works": { es: "/como-funciona-el-chat", en: "/how-the-chat-works" },
} as const;
