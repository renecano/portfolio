import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

const proxy = createMiddleware(routing);
export default proxy;

export const config = {
  // Todo menos API, internos de Next/Vercel y archivos con extensión (imágenes, PDF, sitemap.xml…).
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
