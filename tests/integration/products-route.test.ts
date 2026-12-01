import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { GET } from "@/app/api/products/route";
import type { ProductPage } from "@/lib/api";
import { PRODUCTS } from "@/lib/catalog";

async function get(qs = "") {
  const res = await GET(new NextRequest(`http://localhost/api/products${qs ? `?${qs}` : ""}`));
  return { res, body: await res.json() };
}

async function ids(qs: string) {
  const { res, body } = await get(qs);
  expect(res.status).toBe(200);
  return (body as ProductPage).items.map((p) => p.id);
}

describe("GET /api/products", () => {
  describe("paging", () => {
    it("returns the first 12 products in id order by default", async () => {
      const { res, body } = await get();
      expect(res.status).toBe(200);
      expect(res.headers.get("content-type")).toMatch(/^application\/json/);
      expect(body).toMatchObject({ page: 1, limit: 12, total: PRODUCTS.length });
      expect(body.items.map((p: { id: number }) => p.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    });

    it("returns the rest on page 2", async () => {
      expect(await ids("page=2")).toEqual([13, 14, 15, 16, 17, 18, 19, 20]);
    });

    it("returns an empty page past the end, with the real total", async () => {
      const { body } = await get("page=3");
      expect(body).toEqual({ items: [], page: 3, limit: 12, total: 20 });
    });

    it("honours a custom limit", async () => {
      const { body } = await get("limit=5&page=4");
      expect(body).toMatchObject({ page: 4, limit: 5, total: 20 });
      expect(body.items.map((p: { id: number }) => p.id)).toEqual([16, 17, 18, 19, 20]);
    });

    it("counts the filtered total, not the page size", async () => {
      const { body } = await get("section=best&limit=3");
      expect(body.total).toBe(8);
      expect(body.items).toHaveLength(3);
    });
  });

  describe("filters", () => {
    it.each([
      ["section=saver", [1, 2, 3, 4, 5]],
      ["section=new", [14, 15, 16, 17, 18, 19, 20]],
      ["category=meat", [2, 7, 14]],
      ["featured=true", [1, 6, 14]],
      ["section=best&category=fruits", [6, 8]],
      ["section=new&category=fruits&featured=false", [17, 20]],
      ["category=wine", []],
      ["category=does-not-exist", []],
    ])("%s", async (qs, expected) => {
      expect(await ids(`${qs}&limit=48`)).toEqual(expected);
    });

    it("featured=false returns every non-featured product", async () => {
      const { body } = await get("featured=false&limit=48");
      expect(body.total).toBe(17);
      expect(body.items.every((p: { featured: boolean }) => !p.featured)).toBe(true);
    });
  });

  describe("search (q)", () => {
    it.each([
      ["matches the title", "beef", [2, 7, 14]],
      ["is case-insensitive", "BEEF", [2, 7, 14]],
      ["matches the brand", "pawly", [13, 18]],
      ["matches the category name", "dairies", [5, 10, 19]],
      ["requires every keyword to match", "beef mince", [2, 7]],
      ["treats % literally, not as a LIKE wildcard", "%", [2, 7]],
      ["treats _ literally, not as a LIKE wildcard", "_", []],
      ["combines % with other keywords", "beef 20%", [7]],
      ["returns nothing for an unknown word", "zzz", []],
    ])("%s (q=%s)", async (_, q, expected) => {
      expect(await ids(`q=${encodeURIComponent(q)}&limit=48`)).toEqual(expected);
    });

    it("ranks titles starting with the first keyword first under relevance", async () => {
      // 15 "Frozen Salmon…" starts with the word; 1 and 11 match only through the "Frozen Seafoods" category.
      expect(await ids("q=frozen")).toEqual([15, 1, 11]);
    });

    it("combines search with filters", async () => {
      expect(await ids("q=beef&section=best")).toEqual([7]);
    });
  });

  describe("sort", () => {
    it("price_asc orders by price, then id", async () => {
      expect(await ids("sort=price_asc&limit=8")).toEqual([19, 5, 16, 8, 17, 13, 20, 4]);
    });

    it("price_desc orders by price, highest first", async () => {
      const { body } = await get("sort=price_desc&limit=48");
      const prices = body.items.map((p: { price: { amount: number } }) => p.price.amount);
      expect(prices).toEqual([...prices].sort((a, b) => b - a));
      expect(body.items[0].id).toBe(7);
    });

    it("rating orders by rating, then review count", async () => {
      const all = await ids("sort=rating&limit=48");
      expect(all.slice(0, 7)).toEqual([12, 5, 20, 17, 2, 14, 8]);
      expect(all.at(-1)).toBe(11);
    });

    it("discount orders by percent off, products without a deal last", async () => {
      expect(await ids("sort=discount&limit=7")).toEqual([2, 8, 9, 17, 11, 1, 3]);
    });

    it("sorts within a filter", async () => {
      expect(await ids("category=fruits&sort=price_desc")).toEqual([6, 4, 20, 17, 8]);
    });
  });

  describe("response shape (ProductSummary)", () => {
    it("maps a discounted, low-stock product", async () => {
      const { body } = await get("section=saver");
      const p = body.items.find((x: { id: number }) => x.id === 2);
      expect(p).toEqual({
        id: 2, section: "saver", category: "meat", brand: "Meat Brand", title: "British Beef Mince (10% Fat)",
        icon: "🥩", bg: "#fbefef", rating: 5, reviews: 8, unit: "500g",
        price: { amount: 3500, currency: "USD" },
        compareAt: { amount: 4200, currency: "USD" },
        deal: { percentOff: 15, endsAt: expect.any(String) },
        stock: { status: "low", left: 5, allocation: 20, sold: 15 },
        featured: false,
      });
      expect(Date.parse(p.deal.endsAt)).toBeGreaterThan(Date.now());
    });

    it("reports sold-out, in-stock and untracked stock", async () => {
      const { body } = await get("limit=48");
      const byId = new Map(body.items.map((p: { id: number }) => [p.id, p]));
      expect(byId.get(6)).toMatchObject({ stock: { status: "out_of_stock", left: 0, allocation: 0, sold: 0 }, featured: true });
      expect(byId.get(1)).toMatchObject({ stock: { status: "in_stock", left: 7, allocation: 25, sold: 18 } });
      expect(byId.get(7)).toMatchObject({ stock: { status: "in_stock" } });
      expect(byId.get(7)).not.toHaveProperty("stock.left");
      expect(byId.get(7)).not.toHaveProperty("compareAt");
      expect(byId.get(7)).not.toHaveProperty("deal");
    });

    it("gives every deal on a page the same end time", async () => {
      const { body } = await get("sort=discount&limit=5");
      const ends = new Set(body.items.map((p: { deal: { endsAt: string } }) => p.deal.endsAt));
      expect(ends.size).toBe(1);
    });
  });

  describe("validation (400 problem+json)", () => {
    it.each([
      ["section=fresh", "section must be one of"],
      ["sort=cheapest", "sort must be one of"],
      ["featured=yes", "featured must be true or false"],
      ["page=0", "page must be an integer"],
      ["page=-1", "page must be an integer"],
      ["limit=49", "limit must be an integer from 1 to 48"],
      ["limit=abc", "limit must be an integer from 1 to 48"],
      [`q=${"x".repeat(101)}`, "q must be at most 100 characters"],
      // Inherited Object.prototype keys must be rejected, not reach the SQL ORDER BY.
      ["sort=constructor", "sort must be one of"],
      ["sort=__proto__", "sort must be one of"],
      ["section=toString", "section must be one of"],
    ])("rejects %s", async (qs, detail) => {
      const { res, body } = await get(qs);
      expect(res.status).toBe(400);
      expect(res.headers.get("content-type")).toBe("application/problem+json");
      expect(body).toMatchObject({
        type: "https://greenly.example/problems/bad-request",
        title: "Invalid query parameters",
        status: 400,
      });
      expect(body.detail).toContain(detail);
    });

    it("lists every invalid parameter in detail", async () => {
      const { body } = await get("section=x&sort=y&limit=0");
      expect(body.detail).toContain("section");
      expect(body.detail).toContain("sort");
      expect(body.detail).toContain("limit");
    });

    it("accepts q of exactly 100 characters", async () => {
      const { res } = await get(`q=${"x".repeat(100)}`);
      expect(res.status).toBe(200);
    });
  });
});
