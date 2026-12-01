import type { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import { BANNERS, BRANDS, CATEGORIES, PRODUCTS } from "@/lib/catalog";
import { db } from "@/lib/db";

const count = (table: string) => Number((db().prepare(`SELECT COUNT(*) AS n FROM ${table}`).get() as { n: number }).n);

/** Runs `fn` in a transaction that is always rolled back, so the shared test file stays as seeded. */
function rollback<T>(fn: (conn: DatabaseSync) => T): T {
  const conn = db();
  conn.exec("BEGIN");
  try {
    return fn(conn);
  } finally {
    conn.exec("ROLLBACK");
  }
}

const insertProduct = (conn: DatabaseSync, over: Record<string, string | number> = {}) => {
  const row = { id: 999, section: "saver", category: "fruits", brand: "B", title: "T", icon: "🍎", bg: "#fff", rating: 4, unit: "1kg", price: 100, ...over };
  const cols = Object.keys(row);
  conn.prepare(`INSERT INTO products (${cols.join(", ")}) VALUES (${cols.map(() => "?").join(", ")})`).run(...Object.values(row));
};

describe("lib/db: schema and seed", () => {
  it("creates and seeds every table from lib/catalog.ts", () => {
    expect(count("categories")).toBe(CATEGORIES.length);
    expect(count("brands")).toBe(BRANDS.length);
    expect(count("banners")).toBe(BANNERS.length);
    expect(count("products")).toBe(PRODUCTS.length);
  });

  it("stores prices in cents and optional columns as NULL", () => {
    const row = db().prepare("SELECT price, old_price, sale, sold, stock, featured FROM products WHERE id = 7").get();
    expect({ ...row }).toEqual({ price: 6699, old_price: null, sale: null, sold: null, stock: null, featured: 0 });
  });

  it("returns the same connection on every call", () => {
    expect(db()).toBe(db());
  });

  it("does not reseed when an existing file is reopened", () => {
    const g = globalThis as typeof globalThis & { greenlyDb?: DatabaseSync };
    g.greenlyDb?.close();
    delete g.greenlyDb;
    expect(count("products")).toBe(PRODUCTS.length);
    expect(count("categories")).toBe(CATEGORIES.length);
  });

  it("enables foreign keys and WAL on the connection", () => {
    expect({ ...db().prepare("PRAGMA foreign_keys").get() }).toEqual({ foreign_keys: 1 });
    expect({ ...db().prepare("PRAGMA journal_mode").get() }).toEqual({ journal_mode: "wal" });
  });

  it("indexes products by section and category", () => {
    const names = (db().prepare("PRAGMA index_list(products)").all() as { name: string }[]).map((r) => r.name);
    expect(names).toEqual(expect.arrayContaining(["products_section", "products_category"]));
  });
});

describe("lib/db: constraints", () => {
  it("accepts a valid product and fills in the defaults", () => {
    rollback((conn) => {
      insertProduct(conn);
      expect({ ...conn.prepare("SELECT reviews, featured FROM products WHERE id = 999").get() }).toEqual({ reviews: 0, featured: 0 });
    });
  });

  it("rejects a product whose category does not exist", () => {
    rollback((conn) => expect(() => insertProduct(conn, { category: "nope" })).toThrow(/FOREIGN KEY constraint failed/));
  });

  it("rejects deleting a category that products still use", () => {
    rollback((conn) => expect(() => conn.exec("DELETE FROM categories WHERE key = 'meat'")).toThrow(/FOREIGN KEY constraint failed/));
  });

  it("allows deleting a category no product uses", () => {
    rollback((conn) => {
      conn.exec("DELETE FROM categories WHERE key = 'wine'");
      expect(count("categories")).toBe(CATEGORIES.length - 1);
    });
  });

  it.each([
    ["an unknown section", { section: "bogus" }],
    ["a rating above 5", { rating: 6 }],
    ["a negative rating", { rating: -1 }],
  ])("rejects %s", (_, over) => {
    rollback((conn) => expect(() => insertProduct(conn, over)).toThrow(/CHECK constraint failed/));
  });

  it("rejects a NULL in a required column", () => {
    rollback((conn) =>
      expect(() => conn.prepare("INSERT INTO products (id, section, category) VALUES (998, 'saver', 'fruits')").run()).toThrow(
        /NOT NULL constraint failed/,
      ),
    );
  });

  it("rejects a duplicate product id", () => {
    rollback((conn) => expect(() => insertProduct(conn, { id: 1 })).toThrow(/UNIQUE constraint failed/));
  });

  it("rejects a banner with an unknown placement", () => {
    rollback((conn) =>
      expect(() =>
        conn
          .prepare("INSERT INTO banners (id, placement, title, cta_label, cta_href, position) VALUES ('x', 'top', 'T', 'L', '/', 9)")
          .run(),
      ).toThrow(/CHECK constraint failed/),
    );
  });

  it("defaults banner icons to an empty JSON array", () => {
    rollback((conn) => {
      conn.prepare("INSERT INTO banners (id, placement, title, cta_label, cta_href, position) VALUES ('x', 'side', 'T', 'L', '/', 9)").run();
      expect({ ...conn.prepare("SELECT icons FROM banners WHERE id = 'x'").get() }).toEqual({ icons: "[]" });
    });
  });
});
