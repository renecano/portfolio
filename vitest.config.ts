import { resolve } from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@content": resolve(import.meta.dirname, "content"),
      "@": resolve(import.meta.dirname, "src"),
      "server-only": resolve(import.meta.dirname, "tests/stubs/empty.ts"),
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    // next-intl importa "next/navigation" sin extensión; se transforma con Vite para resolverlo.
    server: { deps: { inline: ["next-intl"] } },
  },
});
