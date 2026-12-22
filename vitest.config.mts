import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const pad = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  esbuild: { jsx: "automatic" },
  resolve: {
    alias: [
      // Bestaat alleen binnen Next; buiten Next gooit het pakket met opzet een fout.
      { find: "server-only", replacement: pad("./tests/leeg.ts") },
      { find: /^@\//, replacement: pad("./") },
    ],
  },
  test: { include: ["tests/**/*.test.{ts,tsx}"], css: { modules: { classNameStrategy: "non-scoped" } } },
});
