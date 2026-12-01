import { describe, expect, it } from "vitest";
import { dealEndsAt, fromProductSummary, money, problem, toProductSummary } from "@/lib/api";
import { PRODUCTS, type Product } from "@/lib/catalog";

const ENDS = "2026-10-20T00:00:00.000Z";

const product = (over: Partial<Product> = {}): Product => ({
  id: 99, section: "saver", cat: "fruits", brand: "Test", title: "Test Apple", icon: "🍎", bg: "#fff",
  rating: 4, reviews: 3, unit: "1kg", price: 1234, ...over,
});

describe("money", () => {
  it("wraps cents in USD", () => {
    expect(money(399)).toEqual({ amount: 399, currency: "USD" });
  });
});

describe("dealEndsAt", () => {
  it("is the next local midnight", () => {
    const now = new Date(2026, 9, 19, 14, 30);
    expect(new Date(dealEndsAt(now))).toEqual(new Date(2026, 9, 20, 0, 0, 0, 0));
  });

  it("rolls to the following day one millisecond before midnight", () => {
    expect(new Date(dealEndsAt(new Date(2026, 9, 19, 23, 59, 59, 999)))).toEqual(new Date(2026, 9, 20));
  });

  it("is a full day away exactly at midnight", () => {
    expect(new Date(dealEndsAt(new Date(2026, 9, 19)))).toEqual(new Date(2026, 9, 20));
  });

  it("crosses month and year boundaries", () => {
    expect(new Date(dealEndsAt(new Date(2026, 11, 31, 12)))).toEqual(new Date(2027, 0, 1));
  });

  it("does not modify the date passed in", () => {
    const now = new Date(2026, 9, 19, 14, 30);
    dealEndsAt(now);
    expect(now).toEqual(new Date(2026, 9, 19, 14, 30));
  });

  it("returns an ISO-8601 string", () => {
    expect(dealEndsAt()).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
  });
});

describe("toProductSummary", () => {
  it("maps a plain product: Money price, category key, featured false, no deal", () => {
    expect(toProductSummary(product(), ENDS)).toEqual({
      id: 99, section: "saver", category: "fruits", brand: "Test", title: "Test Apple", icon: "🍎", bg: "#fff",
      rating: 4, reviews: 3, unit: "1kg", price: { amount: 1234, currency: "USD" },
      stock: { status: "in_stock" }, featured: false,
    });
  });

  it("adds compareAt only when there is an old price", () => {
    expect(toProductSummary(product({ old: 1500 }), ENDS).compareAt).toEqual({ amount: 1500, currency: "USD" });
    expect(toProductSummary(product(), ENDS)).not.toHaveProperty("compareAt");
  });

  it("adds a deal with the given end time only when there is a sale", () => {
    expect(toProductSummary(product({ sale: 15 }), ENDS).deal).toEqual({ percentOff: 15, endsAt: ENDS });
    expect(toProductSummary(product(), ENDS)).not.toHaveProperty("deal");
  });

  it("passes featured through", () => {
    expect(toProductSummary(product({ featured: true }), ENDS).featured).toBe(true);
  });

  describe("stock", () => {
    it.each([
      ["untracked", {}, { status: "in_stock" }],
      ["plenty left", { stock: 25, sold: 18 }, { status: "in_stock", left: 7, allocation: 25, sold: 18 }],
      ["6 left (above the low threshold)", { stock: 10, sold: 4 }, { status: "in_stock", left: 6, allocation: 10, sold: 4 }],
      ["5 left (low threshold)", { stock: 20, sold: 15 }, { status: "low", left: 5, allocation: 20, sold: 15 }],
      ["1 left", { stock: 3, sold: 2 }, { status: "low", left: 1, allocation: 3, sold: 2 }],
      ["sold out", { stock: 10, sold: 10 }, { status: "out_of_stock", left: 0, allocation: 10, sold: 10 }],
      ["zero allocation", { stock: 0, sold: 0 }, { status: "out_of_stock", left: 0, allocation: 0, sold: 0 }],
      ["oversold (never negative)", { stock: 5, sold: 9 }, { status: "out_of_stock", left: 0, allocation: 5, sold: 9 }],
      ["allocation with nothing sold yet", { stock: 8 }, { status: "in_stock", left: 8, allocation: 8, sold: 0 }],
    ] as const)("%s", (_, over, expected) => {
      expect(toProductSummary(product(over), ENDS).stock).toEqual(expected);
    });
  });
});

describe("fromProductSummary", () => {
  it.each(PRODUCTS.map((p) => [p.id, p] as const))("round-trips seed product %i", (_, p) => {
    const back = fromProductSummary(toProductSummary(p, ENDS));
    expect(back).toEqual({ ...p, featured: p.featured ?? false });
  });
});

describe("problem", () => {
  it("builds an RFC 9457 problem+json response", async () => {
    const res = problem(400, "bad-request", "Invalid query parameters", { detail: "page must be an integer ≥ 1." });
    expect(res.status).toBe(400);
    expect(res.headers.get("content-type")).toBe("application/problem+json");
    expect(await res.json()).toEqual({
      type: "https://greenly.example/problems/bad-request",
      title: "Invalid query parameters",
      status: 400,
      detail: "page must be an integer ≥ 1.",
    });
  });

  it("works without extra members", async () => {
    const res = problem(404, "not-found", "Not found");
    expect(await res.json()).toEqual({ type: "https://greenly.example/problems/not-found", title: "Not found", status: 404 });
  });
});
