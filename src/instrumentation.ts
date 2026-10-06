import { assertMockAllowed } from "@/lib/ai/config";

// Se ejecuta una vez al arrancar el servidor: si AI_MOCK está activo en producción, el
// servidor no arranca (además de la validación del build en next.config.ts).
export function register() {
  assertMockAllowed(process.env);
}
