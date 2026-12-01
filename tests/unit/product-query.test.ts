import { describe, expect, it } from "vitest";
import { MAX_LIMIT, MAX_PAGE, MAX_Q, PAGE_SIZE, apiProductsHref, parseProductQuery, searchHref } from "@/lib/product-query";

const PAGE_ERROR = `page must be an integer from 1 to ${MAX_PAGE}.`;

const parse = (params: Record<string, string> = {}) => parseProductQuery((key) => params[key]);

describe("parseProductQuery", () => {
  it("returns the defaults when no parameter is given", () => {
    expect(parse()).toEqual({ query: { sort: "relevance", page: 1, limit: PAGE_SIZE }, errors: [] });
  });

  it("parses every valid parameter", () => {
    const { query, errors } = parse({
      section: "best", category: "meat", q: "beef", featured: "true", sort: "price_desc", page: "3", limit: "24",
    });
    expect(errors).toEqual([]);
    expect(query).toEqual({ section: "best", category: "meat", q: "beef", featured: true, sort: "price_desc", page: 3, limit: 24 });
  });

  it("parses featured=false as false, not as missing", () => {
    expect(parse({ featured: "false" }).query.featured).toBe(false);
  });

  it("trims whitespace and treats blank values as missing", () => {
    const { query, errors } = parse({ section: "  saver ", q: "   ", category: "", page: " 2 " });
    expect(errors).toEqual([]);
    expect(query).toEqual({ section: "saver", sort: "relevance", page: 2, limit: PAGE_SIZE });
  });

  it.each([
    ["section", "fresh", "section must be one of: saver, best, new."],
    ["sort", "cheapest", "sort must be one of: relevance, price_asc, price_desc, rating, discount."],
    ["featured", "yes", "featured must be true or false."],
    ["page", "0", PAGE_ERROR],
    ["page", "1.5", PAGE_ERROR],
    ["page", "abc", PAGE_ERROR],
    ["page", String(MAX_PAGE + 1), PAGE_ERROR],
    ["limit", "0", `limit must be an integer from 1 to ${MAX_LIMIT}.`],
    ["limit", String(MAX_LIMIT + 1), `limit must be an integer from 1 to ${MAX_LIMIT}.`],
  ])("rejects %s=%s and keeps the default", (key, value, message) => {
    const { query, errors } = parse({ [key]: value });
    expect(errors).toEqual([message]);
    expect(query).toEqual({ sort: "relevance", page: 1, limit: PAGE_SIZE });
  });

  it.each([
    ["page", "1", 1],
    ["page", String(MAX_PAGE), MAX_PAGE],
    ["limit", "1", 1],
    ["limit", String(MAX_LIMIT), MAX_LIMIT],
  ])("accepts the boundary %s=%s", (key, value, expected) => {
    const { query, errors } = parse({ [key]: value });
    expect(errors).toEqual([]);
    expect(query[key as "page" | "limit"]).toBe(expected);
  });

  // Object.prototype keys are not valid enum values; `key in obj` alone would accept them.
  it.each([
    ["section", "toString"],
    ["section", "constructor"],
    ["sort", "constructor"],
    ["sort", "__proto__"],
    ["sort", "hasOwnProperty"],
  ])("rejects the inherited property name %s=%s", (key, value) => {
    const { query, errors } = parse({ [key]: value });
    expect(errors).toHaveLength(1);
    expect(query).toEqual({ sort: "relevance", page: 1, limit: PAGE_SIZE });
  });

  it("reports a too-long q but still searches its first MAX_Q characters", () => {
    const { query, errors } = parse({ q: "a".repeat(MAX_Q + 1) });
    expect(errors).toEqual([`q must be at most ${MAX_Q} characters.`]);
    expect(query.q).toBe("a".repeat(MAX_Q));
  });

  it("accepts q of exactly MAX_Q characters", () => {
    expect(parse({ q: "a".repeat(MAX_Q) }).errors).toEqual([]);
  });

  it("collects every error, in parameter order", () => {
    const { errors } = parse({ limit: "100", section: "x", sort: "y", featured: "1" });
    expect(errors).toHaveLength(4);
    expect(errors.map((e) => e.split(" ")[0])).toEqual(["section", "featured", "sort", "limit"]);
  });
});

describe("apiProductsHref", () => {
  it("writes keys in a fixed order whatever order they were given in", () => {
    expect(apiProductsHref({ limit: 5, q: "tea", section: "new", page: 2 })).toBe("/api/products?section=new&q=tea&page=2&limit=5");
  });

  it("drops undefined and empty values but keeps featured=false", () => {
    expect(apiProductsHref({ category: "", q: undefined, featured: false })).toBe("/api/products?featured=false");
  });

  it("URL-encodes the search text", () => {
    expect(apiProductsHref({ q: "beef & 20%" })).toBe("/api/products?q=beef+%26+20%25");
  });

  it("round-trips through parseProductQuery", () => {
    const original = { section: "best", category: "fruits", q: "melon", featured: true, sort: "rating", page: 2, limit: 6 } as const;
    const params = new URL(apiProductsHref(original), "http://x").searchParams;
    expect(parseProductQuery((k) => params.get(k) ?? undefined)).toEqual({ query: original, errors: [] });
  });
});

describe("searchHref", () => {
  it("is the bare /search path for an empty query", () => {
    expect(searchHref({})).toBe("/search");
  });

  it("drops default sort and page 1", () => {
    expect(searchHref({ q: "milk", sort: "relevance", page: 1 })).toBe("/search?q=milk");
  });

  it("keeps non-default values", () => {
    expect(searchHref({ q: "milk", category: "milk", section: "new", sort: "price_asc", page: 3 })).toBe(
      "/search?q=milk&category=milk&section=new&sort=price_asc&page=3",
    );
  });

  it("keeps featured and a non-default limit so pager links match the current page size", () => {
    expect(searchHref({ featured: true, page: 2, limit: 6 })).toBe("/search?featured=true&page=2&limit=6");
    expect(searchHref({ limit: 12 })).toBe("/search");
  });
});

describe("integer params", () => {
  it.each(["0x2", "1e1", "2.0", "0b11", "-1", " 2x"])("rejects %j as page", (raw) => {
    const { errors } = parseProductQuery((k) => (k === "page" ? raw : undefined));
    expect(errors).toHaveLength(1);
  });
});
