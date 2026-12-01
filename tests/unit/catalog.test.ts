import { describe, expect, it } from "vitest";
import {
  CATEGORIES, PRODUCTS, categoryOf, fmt, galleryOf, productById, productsIn, ratingBreakdown, relatedTo, stockLeft,
  type Product,
} from "@/lib/catalog";

const p = (over: Partial<Product>) => ({ ...PRODUCTS[0], stock: undefined, sold: undefined, ...over });

describe("stockLeft", () => {
  it("is undefined when stock is not tracked", () => {
    expect(stockLeft(p({}))).toBeUndefined();
    expect(stockLeft(p({ sold: 4 }))).toBeUndefined();
  });

  it("is allocation minus sold", () => {
    expect(stockLeft(p({ stock: 25, sold: 18 }))).toBe(7);
  });

  it("treats missing sold as 0", () => {
    expect(stockLeft(p({ stock: 12 }))).toBe(12);
  });

  it("never goes below 0", () => {
    expect(stockLeft(p({ stock: 3, sold: 5 }))).toBe(0);
  });
});

describe("fmt", () => {
  it.each([
    [0, "$0.00"],
    [5, "$0.05"],
    [399, "$3.99"],
    [4900, "$49.00"],
    [123456, "$1,234.56"],
  ])("formats %i cents as %s", (cents, text) => {
    expect(fmt(cents)).toBe(text);
  });
});

describe("lookups", () => {
  it("productById finds a product or returns undefined", () => {
    expect(productById(2)?.title).toBe("British Beef Mince (10% Fat)");
    expect(productById(999)).toBeUndefined();
  });

  it("productsIn returns one section in seed order", () => {
    expect(productsIn("saver").map((x) => x.id)).toEqual([1, 2, 3, 4, 5]);
  });

  it("categoryOf resolves the category, or undefined for an unknown key", () => {
    expect(categoryOf(PRODUCTS[1])?.name).toBe("Raw Meats");
    expect(categoryOf(p({ cat: "nope" }))).toBeUndefined();
  });
});

describe("relatedTo", () => {
  const beef = productById(2)!; // meat, saver

  it("lists the same category first, then the same section, never the product itself", () => {
    expect(relatedTo(beef).map((x) => x.id)).toEqual([7, 14, 1, 3, 4, 5]);
  });

  it("respects the limit", () => {
    expect(relatedTo(beef, 3).map((x) => x.id)).toEqual([7, 14, 1]);
  });

  it("caps at 8 by default", () => {
    expect(relatedTo(productById(6)!)).toHaveLength(8);
  });
});

describe("galleryOf", () => {
  it("returns the product shot, packaging, label and a category serving view", () => {
    expect(galleryOf(productById(5)!)).toEqual([
      { icon: "🥛", label: "product" },
      { icon: "📦", label: "packaging" },
      { icon: "🏷️", label: "label" },
      { icon: "🥣", label: "serving suggestion" },
    ]);
  });

  it("falls back to a plate for an unknown category", () => {
    expect(galleryOf(p({ cat: "nope" }))[3].icon).toBe("🍽️");
  });
});

describe("ratingBreakdown", () => {
  it.each(PRODUCTS.map((x) => [x.id, x] as const))("product %i: five rows that add up to its reviews and peak at its rating", (_, x) => {
    const rows = ratingBreakdown(x);
    expect(rows.map((r) => r.stars)).toEqual([5, 4, 3, 2, 1]);
    expect(rows.reduce((sum, r) => sum + r.count, 0)).toBe(x.reviews);
    const peak = rows.find((r) => r.stars === x.rating)!.count;
    expect(rows.every((r) => r.count <= peak)).toBe(true);
  });

  it("returns all zeros for a product without reviews", () => {
    expect(ratingBreakdown(p({ rating: 4, reviews: 0 })).map((r) => r.count)).toEqual([0, 0, 0, 0, 0]);
  });
});

describe("seed data", () => {
  it("gives every product a unique id", () => {
    expect(new Set(PRODUCTS.map((x) => x.id)).size).toBe(PRODUCTS.length);
  });

  it("only uses known category keys (the DB foreign key would reject others)", () => {
    const keys = new Set(CATEGORIES.map((c) => c.key));
    expect(PRODUCTS.filter((x) => !keys.has(x.cat))).toEqual([]);
  });

  it("keeps ratings within the DB CHECK range 0..5", () => {
    expect(PRODUCTS.every((x) => Number.isInteger(x.rating) && x.rating >= 0 && x.rating <= 5)).toBe(true);
  });

  it("has a compare-at price above the price whenever a product is on sale", () => {
    for (const x of PRODUCTS.filter((x) => x.old !== undefined)) expect(x.old).toBeGreaterThan(x.price);
  });
});
