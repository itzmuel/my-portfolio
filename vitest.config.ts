import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [{
    name: "vitest-server-only-stub",
    resolveId(id) {
      if (id === "server-only") return "\0vitest-server-only";
    },
    load(id) {
      if (id === "\0vitest-server-only") return "export {};";
    },
  }],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL(".", import.meta.url)),
    },
  },
  test: {
    environment: "jsdom",
    include: ["components/**/*.test.tsx", "lib/assistant/**/*.test.ts"],
    clearMocks: true,
  },
});
