import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { assertMockAllowed } from "./src/lib/ai/config";

// El chat con proveedores de prueba (AI_MOCK=true) nunca puede construirse para producción.
assertMockAllowed(process.env);

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

// Política de contenido. Las páginas son estáticas, así que no hay nonce por petición:
// los scripts inline de Next y de next-themes requieren 'unsafe-inline'. Los demás
// orígenes quedan cerrados a 'self' (Vercel Analytics se sirve desde /_vercel).
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "media-src 'self' blob:",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  // Micrófono solo para este origen: lo usa el chat por voz.
  { key: "Permissions-Policy", value: "camera=(), geolocation=(), microphone=(self), payment=(), usb=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const nextConfig: NextConfig = {
  // Permite builds paralelos (p. ej. la medición de Lighthouse en .next-lighthouse).
  distDir: process.env.NEXT_DIST_DIR || ".next",
  poweredByHeader: false,
  experimental: {
    // CSS en un <style> del HTML en lugar de un <link>: quita una ida y vuelta del camino
    // crítico. Tailwind genera poco CSS y casi todas las visitas son primeras visitas.
    inlineCss: true,
  },
  reactStrictMode: true,
  images: {
    // Solo WebP: AVIF pesa menos pero su decodificación en móviles lentos sube el TBT.
    formats: ["image/webp"],
    qualities: [75, 90],
  },
  // El contenido MDX se lee con fs en build; se incluye por si alguna ruta se renderiza en el servidor.
  outputFileTracingIncludes: {
    "/[locale]/projects/[slug]": ["./content/projects/**/*.mdx"],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default withNextIntl(nextConfig);
