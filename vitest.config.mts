import { readFileSync } from "node:fs";
import path from "node:path";
import { defineConfig, type Plugin } from "vitest/config";

// next.config.ts makes Turbopack import *.md and *.yaml as text (e.g. openapi.yaml in lib/openapi.ts); do the same here.
const textImports: Plugin = {
  name: "text-imports",
  enforce: "pre",
  load(id) {
    const file = id.split("?")[0];
    if (/\.(md|yaml)$/.test(file)) return `export default ${JSON.stringify(readFileSync(file, "utf8"))};`;
  },
};

// Backend tests only. `unit` covers pure logic in lib/ with no database; `integration` calls the
// route handlers against a throwaway SQLite file (see tests/setup/integration.ts).
// `--mode report` (npm run test:report) also writes a self-contained HTML report to reports/tests.
export default defineConfig(({ mode }) => ({
  plugins: [textImports],
  resolve: { alias: { "@": path.resolve(import.meta.dirname) } },
  test: {
    reporters: mode === "report" ? ["default", ["html", { outputDir: "reports/tests", singleFile: true }]] : ["default"],
    projects: [
      { extends: true, test: { name: "unit", environment: "node", include: ["tests/unit/**/*.test.ts"] } },
      {
        extends: true,
        test: {
          name: "integration",
          environment: "node",
          include: ["tests/integration/**/*.test.ts"],
          setupFiles: ["tests/setup/integration.ts"],
        },
      },
    ],
    coverage: {
      provider: "v8",
      include: [
        "app/api/**/*.ts", "app/docs/**/route.ts",
        "lib/api.ts", "lib/catalog.ts", "lib/db.ts", "lib/openapi.ts", "lib/product-query.ts", "lib/queries.ts",
      ],
      reporter: ["text", "html", "json-summary"],
      reportsDirectory: "reports/coverage",
    },
  },
}));
