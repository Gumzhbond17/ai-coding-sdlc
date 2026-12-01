// Child process for tests/integration/db-concurrency.test.ts: opens DATABASE_PATH through lib/db.ts,
// like one `next build` worker, and prints the row counts it sees as JSON.
// Node strips the TypeScript itself; the hook only adds the ".ts" that lib/ imports leave out.
import { registerHooks } from "node:module";

registerHooks({
  resolve(specifier, context, next) {
    try {
      return next(specifier, context);
    } catch (err) {
      if (specifier.startsWith(".") && !/\.[cm]?[jt]s$/.test(specifier)) return next(`${specifier}.ts`, context);
      throw err;
    }
  },
});

const { db } = await import("../../lib/db.ts");
// Process start-up takes longer than seeding, so wait for a shared start time (ms since epoch) to make the opens overlap.
const startAt = Number(process.env.START_AT ?? 0);
while (Date.now() < startAt);
const count = (table) => Number(db().prepare(`SELECT COUNT(*) AS n FROM ${table}`).get().n);
process.stdout.write(JSON.stringify({ products: count("products"), categories: count("categories"), brands: count("brands"), banners: count("banners") }));
