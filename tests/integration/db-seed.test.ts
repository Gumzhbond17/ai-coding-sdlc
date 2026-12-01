import { DatabaseSync } from "node:sqlite";
import { describe, expect, it, vi } from "vitest";
import { CATEGORIES, PRODUCTS, type Product } from "@/lib/catalog";
import { db } from "@/lib/db";

// The last product points at a category that doesn't exist, so seeding fails on its very last
// insert, after every other table has been filled. The test removes it again to let seeding succeed.
const BAD = vi.hoisted<Product>(() => ({
  id: 999, section: "saver", cat: "no-such-category", brand: "B", title: "T", icon: "🧪", bg: "#fff",
  rating: 4, reviews: 0, unit: "1kg", price: 100,
}));

vi.mock("@/lib/catalog", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/catalog")>();
  return { ...actual, PRODUCTS: [...actual.PRODUCTS, BAD] };
});

const g = globalThis as typeof globalThis & { greenlyDb?: DatabaseSync };

/** Tables in the test file, read through a separate connection so lib/db.ts state is untouched. */
function tables() {
  const conn = new DatabaseSync(process.env.DATABASE_PATH!);
  try {
    return (conn.prepare("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name").all() as { name: string }[]).map((r) => r.name);
  } finally {
    conn.close();
  }
}

describe("lib/db: seeding a fresh file", () => {
  it("rolls back schema and data when seeding fails, and does not cache the connection", () => {
    expect(() => db()).toThrow(/FOREIGN KEY constraint failed/);
    expect(g.greenlyDb).toBeUndefined();
    // CREATE TABLE ran in the same transaction, so the file is left empty rather than half-seeded.
    expect(tables()).toEqual([]);
  });

  it("fails the same way on the next call instead of returning a broken connection", () => {
    expect(() => db()).toThrow(/FOREIGN KEY constraint failed/);
    expect(tables()).toEqual([]);
  });

  it("seeds normally once the data is valid (nothing left over from the failed attempts)", () => {
    PRODUCTS.splice(PRODUCTS.indexOf(BAD), 1);
    const conn = db();
    expect(tables()).toEqual(["banners", "brands", "categories", "products"]);
    expect(Number((conn.prepare("SELECT COUNT(*) AS n FROM products").get() as { n: number }).n)).toBe(PRODUCTS.length);
    expect(Number((conn.prepare("SELECT COUNT(*) AS n FROM categories").get() as { n: number }).n)).toBe(CATEGORIES.length);
    expect(conn.prepare("SELECT id FROM products WHERE id = 999").get()).toBeUndefined();
  });
});
