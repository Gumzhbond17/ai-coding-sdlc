import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { BANNERS, BRANDS, CATEGORIES, PRODUCTS } from "./catalog";

// SQLite via Node's built-in driver (no native addon). The file is created and seeded from
// lib/catalog.ts on first use; delete it (`npm run db:reset`) to reseed.
const FILE = process.env.DATABASE_PATH ?? path.join(process.cwd(), "data", "greenly.db");

const SCHEMA = `
CREATE TABLE IF NOT EXISTS categories (
  key      TEXT PRIMARY KEY,
  name     TEXT NOT NULL,
  icon     TEXT NOT NULL,
  position INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS brands (
  id       INTEGER PRIMARY KEY,
  label    TEXT NOT NULL,
  title    TEXT NOT NULL,
  icon     TEXT NOT NULL,
  bg       TEXT NOT NULL,
  href     TEXT,
  position INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS banners (
  id        TEXT PRIMARY KEY,
  placement TEXT NOT NULL CHECK (placement IN ('main', 'side')),
  title     TEXT NOT NULL,
  text      TEXT,
  icons     TEXT NOT NULL DEFAULT '[]', -- JSON array of emoji
  cta_label TEXT NOT NULL,
  cta_href  TEXT NOT NULL,
  position  INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS products (
  id        INTEGER PRIMARY KEY,
  section   TEXT NOT NULL CHECK (section IN ('saver', 'best', 'new')),
  category  TEXT NOT NULL REFERENCES categories (key),
  brand     TEXT NOT NULL,
  title     TEXT NOT NULL,
  icon      TEXT NOT NULL,
  bg        TEXT NOT NULL,
  rating    INTEGER NOT NULL CHECK (rating BETWEEN 0 AND 5),
  reviews   INTEGER NOT NULL DEFAULT 0,
  unit      TEXT NOT NULL,
  price     INTEGER NOT NULL, -- cents
  old_price INTEGER,          -- cents
  sale      INTEGER,          -- percent
  sold      INTEGER,
  stock     INTEGER,          -- deal allocation; NULL = untracked
  featured  INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS products_section ON products (section);
CREATE INDEX IF NOT EXISTS products_category ON products (category);
`;

function seed(db: DatabaseSync) {
  const cat = db.prepare("INSERT INTO categories (key, name, icon, position) VALUES (?, ?, ?, ?)");
  CATEGORIES.forEach((c, i) => cat.run(c.key, c.name, c.icon, i));

  const brand = db.prepare("INSERT INTO brands (label, title, icon, bg, href, position) VALUES (?, ?, ?, ?, ?, ?)");
  BRANDS.forEach((b, i) => brand.run(b.label, b.title, b.icon, b.bg, b.href ?? null, i));

  const banner = db.prepare(
    "INSERT INTO banners (id, placement, title, text, icons, cta_label, cta_href, position) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
  );
  BANNERS.forEach((b, i) => banner.run(b.id, b.placement, b.title, b.text ?? null, JSON.stringify(b.icons), b.cta.label, b.cta.href, i));

  const product = db.prepare(`
    INSERT INTO products (id, section, category, brand, title, icon, bg, rating, reviews, unit, price, old_price, sale, sold, stock, featured)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  for (const p of PRODUCTS) {
    product.run(
      p.id, p.section, p.cat, p.brand, p.title, p.icon, p.bg, p.rating, p.reviews, p.unit,
      p.price, p.old ?? null, p.sale ?? null, p.sold ?? null, p.stock ?? null, p.featured ? 1 : 0,
    );
  }
}

function open() {
  mkdirSync(path.dirname(FILE), { recursive: true });
  const db = new DatabaseSync(FILE);
  try {
    // `next build` prerenders in parallel workers, so several processes may open a fresh file at once.
    // These can throw SQLITE_BUSY after the busy_timeout, so they sit inside the try as well.
    db.exec("PRAGMA busy_timeout = 5000; PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");
    db.exec("BEGIN IMMEDIATE");
    try {
      db.exec(SCHEMA);
      const { n } = db.prepare("SELECT COUNT(*) AS n FROM products").get() as { n: number };
      if (n === 0) seed(db);
      db.exec("COMMIT");
    } catch (err) {
      db.exec("ROLLBACK");
      throw err;
    }
  } catch (err) {
    db.close(); // the connection is never cached, so close it here or the file handle leaks
    throw err;
  }
  return db;
}

// One connection per server process; kept on globalThis so dev hot reloads don't leak handles.
const g = globalThis as typeof globalThis & { greenlyDb?: DatabaseSync };

export function db() {
  return (g.greenlyDb ??= open());
}
