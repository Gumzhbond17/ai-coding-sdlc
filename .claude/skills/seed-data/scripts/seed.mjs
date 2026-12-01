// Seed-data helper for the seed-data skill. Run from anywhere:
//   node .claude/skills/seed-data/scripts/seed.mjs check   validate lib/catalog.ts (no DB access)
//   node .claude/skills/seed-data/scripts/seed.mjs status  row counts + is data/greenly.db in sync with lib/catalog.ts?
//   node .claude/skills/seed-data/scripts/seed.mjs reset   delete the DB file and reseed it through lib/db.ts
// DATABASE_PATH overrides the file, as in lib/db.ts. Node strips the TypeScript itself; the hook
// only adds the ".ts" that lib/ imports leave out (same trick as tests/helpers/open-db.mjs).
import { existsSync, rmSync } from "node:fs";
import { registerHooks } from "node:module";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const FILE = process.env.DATABASE_PATH ?? path.join(ROOT, "data", "greenly.db");
const TABLES = ["categories", "brands", "banners", "products"];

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

const load = (rel) => import(pathToFileURL(path.join(ROOT, rel)).href);
const rel = (f) => path.relative(ROOT, f) || f;

// ---------------------------------------------------------------------------------------------
// check: the rules lib/db.ts SCHEMA enforces, plus the ones the app and tests rely on.

function check({ CATEGORIES, BRANDS, BANNERS, PRODUCTS }) {
  const errors = [];
  const warnings = [];
  const dupes = (values) => values.filter((v, i) => values.indexOf(v) !== i);
  const isInt = Number.isInteger;

  const catKeys = CATEGORIES.map((c) => c.key);
  for (const k of dupes(catKeys)) errors.push(`categories: duplicate key "${k}"`);
  for (const c of CATEGORIES) {
    if (!/^[a-z0-9-]+$/.test(c.key)) errors.push(`categories["${c.key}"]: key must be a lowercase slug`);
    if (!c.name || !c.icon) errors.push(`categories["${c.key}"]: name and icon are required`);
  }

  for (const [i, b] of BRANDS.entries()) {
    if (!b.label || !b.title || !b.icon || !b.bg) errors.push(`brands[${i}]: label, title, icon and bg are required`);
    if (b.href !== undefined && !b.href.startsWith("/")) warnings.push(`brands[${i}] "${b.label}": href "${b.href}" is not an internal path`);
  }

  for (const id of dupes(BANNERS.map((b) => b.id))) errors.push(`banners: duplicate id "${id}"`);
  for (const b of BANNERS) {
    if (!["main", "side"].includes(b.placement)) errors.push(`banners["${b.id}"]: placement must be main | side`);
    if (!Array.isArray(b.icons)) errors.push(`banners["${b.id}"]: icons must be an array`);
    if (!b.cta?.label || !b.cta?.href) errors.push(`banners["${b.id}"]: cta.label and cta.href are required`);
  }
  for (const placement of ["main", "side"]) {
    if (!BANNERS.some((b) => b.placement === placement)) warnings.push(`banners: no "${placement}" banner, the home hero will be missing it`);
  }

  const ids = PRODUCTS.map((p) => p.id);
  for (const id of dupes(ids)) errors.push(`products: duplicate id ${id}`);
  if (PRODUCTS.length === 0) errors.push("products: empty — /products/[id] generateStaticParams must return at least one entry");
  if (!ids.includes(2)) errors.push("products: id 2 is missing — /product and /products redirect to /products/2 (next.config.ts)");
  for (const p of PRODUCTS) {
    const at = `products[id=${p.id}]`;
    if (!isInt(p.id) || p.id < 1) errors.push(`${at}: id must be a positive integer`);
    if (!["saver", "best", "new"].includes(p.section)) errors.push(`${at}: section must be saver | best | new`);
    if (!catKeys.includes(p.cat)) errors.push(`${at}: cat "${p.cat}" is not a category key (FOREIGN KEY would fail)`);
    for (const f of ["brand", "title", "icon", "bg", "unit"]) if (!p[f]) errors.push(`${at}: ${f} is required`);
    if (!isInt(p.rating) || p.rating < 0 || p.rating > 5) errors.push(`${at}: rating must be an integer 0–5`);
    if (!isInt(p.reviews) || p.reviews < 0) errors.push(`${at}: reviews must be a non-negative integer`);
    if (!isInt(p.price) || p.price <= 0) errors.push(`${at}: price must be positive integer cents (e.g. 3500 = $35.00)`);
    if (p.old !== undefined && (!isInt(p.old) || p.old <= p.price)) errors.push(`${at}: old must be integer cents above price`);
    if (p.sale !== undefined && (!isInt(p.sale) || p.sale < 1 || p.sale > 99)) errors.push(`${at}: sale must be an integer percent 1–99`);
    if ((p.old === undefined) !== (p.sale === undefined)) warnings.push(`${at}: old and sale are normally set together`);
    for (const f of ["sold", "stock"]) if (p[f] !== undefined && (!isInt(p[f]) || p[f] < 0)) errors.push(`${at}: ${f} must be a non-negative integer`);
    if (p.sold !== undefined && p.stock === undefined) warnings.push(`${at}: sold without stock is ignored (stock untracked)`);
    if (p.stock !== undefined && (p.sold ?? 0) > p.stock) warnings.push(`${at}: sold (${p.sold}) exceeds stock (${p.stock}); shown as out of stock`);
  }
  for (const s of ["saver", "best", "new"]) {
    if (!PRODUCTS.some((p) => p.section === s)) warnings.push(`products: section "${s}" is empty, its home page row will be blank`);
  }
  for (const c of CATEGORIES) {
    if (!PRODUCTS.some((p) => p.cat === c.key)) warnings.push(`categories["${c.key}"]: has no products`);
  }
  return { errors, warnings };
}

function report({ errors, warnings }) {
  for (const w of warnings) console.log(`  warn   ${w}`);
  for (const e of errors) console.log(`  ERROR  ${e}`);
  if (!errors.length && !warnings.length) console.log("  ok     no problems found");
}

// ---------------------------------------------------------------------------------------------
// status: compare the DB rows with what lib/db.ts seed() would insert from lib/catalog.ts.

const nul = (v) => v ?? null;

function expectedRows({ CATEGORIES, BRANDS, BANNERS, PRODUCTS }) {
  return {
    categories: CATEGORIES.map((c, i) => ({ key: c.key, name: c.name, icon: c.icon, position: i })),
    brands: BRANDS.map((b, i) => ({ label: b.label, title: b.title, icon: b.icon, bg: b.bg, href: nul(b.href), position: i })),
    banners: BANNERS.map((b, i) => ({
      id: b.id, placement: b.placement, title: b.title, text: nul(b.text), icons: JSON.stringify(b.icons),
      cta_label: b.cta.label, cta_href: b.cta.href, position: i,
    })),
    products: [...PRODUCTS].sort((a, b) => a.id - b.id).map((p) => ({
      id: p.id, section: p.section, category: p.cat, brand: p.brand, title: p.title, icon: p.icon, bg: p.bg,
      rating: p.rating, reviews: p.reviews, unit: p.unit, price: p.price, old_price: nul(p.old), sale: nul(p.sale),
      sold: nul(p.sold), stock: nul(p.stock), featured: p.featured ? 1 : 0,
    })),
  };
}

const ORDER_BY = { categories: "position", brands: "position", banners: "position", products: "id" };

function status(catalog) {
  console.log(`Database: ${rel(FILE)}`);
  if (!existsSync(FILE)) {
    console.log("  missing — run `reset`, or start the app (lib/db.ts seeds it on first request)");
    return false;
  }
  const conn = new DatabaseSync(FILE, { readOnly: true });
  let inSync = true;
  try {
    const have = new Set(conn.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().map((r) => r.name));
    const expected = expectedRows(catalog);
    for (const table of TABLES) {
      if (!have.has(table)) {
        console.log(`  ${table.padEnd(11)} table missing (schema changed?) — run reset`);
        inSync = false;
        continue;
      }
      const cols = Object.keys(expected[table][0] ?? {});
      const rows = cols.length
        ? conn.prepare(`SELECT ${cols.join(", ")} FROM ${table} ORDER BY ${ORDER_BY[table]}`).all().map((r) => JSON.stringify({ ...r }))
        : [];
      const want = expected[table].map((r) => JSON.stringify(r));
      const differing = want.filter((w, i) => w !== rows[i]).length + Math.max(0, rows.length - want.length);
      const ok = rows.length === want.length && differing === 0;
      if (!ok) inSync = false;
      console.log(`  ${table.padEnd(11)} ${String(rows.length).padStart(3)} rows (catalog ${want.length})  ${ok ? "in sync" : `OUT OF SYNC, ${differing} row(s) differ`}`);
    }
  } catch (err) {
    console.log(`  could not compare: ${err.message} — the schema probably changed; run reset`);
    inSync = false;
  } finally {
    conn.close();
  }
  if (!inSync) console.log("  lib/db.ts only seeds an empty file, so catalog/schema edits need `reset`.");
  return inSync;
}

// ---------------------------------------------------------------------------------------------
// reset: delete the file (+ WAL/SHM) and let lib/db.ts create and seed it, exactly as the app does.

async function reset() {
  for (const suffix of ["", "-wal", "-shm"]) {
    try {
      rmSync(FILE + suffix, { force: true });
    } catch (err) {
      if (["EBUSY", "EPERM", "EACCES"].includes(err.code)) {
        console.error(`Cannot delete ${rel(FILE + suffix)}: it is open in another process.`);
        console.error("Stop `npm run dev` / `npm run start` (and any SQLite viewer) and run reset again.");
        process.exit(1);
      }
      throw err;
    }
  }
  process.env.DATABASE_PATH = FILE;
  const { db } = await load("lib/db.ts");
  const conn = db();
  const counts = TABLES.map((t) => `${t} ${conn.prepare(`SELECT COUNT(*) AS n FROM ${t}`).get().n}`);
  conn.close();
  delete globalThis.greenlyDb;
  console.log(`Seeded ${rel(FILE)}: ${counts.join(", ")}`);
}

// ---------------------------------------------------------------------------------------------

const cmd = process.argv[2] ?? "status";
const catalog = await load("lib/catalog.ts");

if (cmd === "check") {
  console.log("Catalog: lib/catalog.ts");
  const result = check(catalog);
  report(result);
  process.exit(result.errors.length ? 1 : 0);
} else if (cmd === "status") {
  process.exit(status(catalog) ? 0 : 1);
} else if (cmd === "reset") {
  console.log("Catalog: lib/catalog.ts");
  const result = check(catalog);
  report(result);
  if (result.errors.length) {
    console.error("Fix the errors above first; seeding would fail and roll back.");
    process.exit(1);
  }
  await reset();
  process.exit(status(catalog) ? 0 : 1);
} else {
  console.error("Usage: node .claude/skills/seed-data/scripts/seed.mjs <check|status|reset>");
  process.exit(2);
}
