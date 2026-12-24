import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      // O motor da lancheria-2 entra por `next/dynamic` (pedaço de JavaScript
      // próprio — ver o arquivo). `renderToStaticMarkup` não espera import
      // dinâmico; nos testes a skin recebe o componente do pacote direto.
      "./interactive/Motor": "@radar/lancheria-rx/client",
    },
  },
  test: {
    include: ["src/**/*.test.{ts,tsx}"],
    environment: "node",
  },
});
