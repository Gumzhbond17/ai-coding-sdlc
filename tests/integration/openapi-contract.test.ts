import { readdirSync } from "node:fs";
import path from "node:path";
import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import * as banners from "@/app/api/banners/route";
import * as brands from "@/app/api/brands/route";
import * as categories from "@/app/api/categories/route";
import * as hello from "@/app/api/hello/route";
import * as products from "@/app/api/products/route";
import { db } from "@/lib/db";
import { expectContract, spec } from "../helpers/openapi";

// Every implemented /api route, called for real against the test database, must answer exactly what
// openapi.yaml documents: status, content type and body schema.

const HANDLERS: Record<string, Record<string, unknown>> = {
  "/api/banners": banners,
  "/api/brands": brands,
  "/api/categories": categories,
  "/api/hello": hello,
  "/api/products": products,
};
const HTTP = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"];

const req = (url: string) => new NextRequest(`http://localhost${url}`);

async function rollback(fn: () => Promise<void>) {
  const conn = db();
  conn.exec("BEGIN");
  try {
    await fn();
  } finally {
    conn.exec("ROLLBACK");
  }
}

describe("implemented routes are documented", () => {
  it("covers every route.ts under app/api", () => {
    const found = readdirSync("app/api", { recursive: true, encoding: "utf8" })
      .filter((f) => path.basename(f) === "route.ts")
      .map((f) => `/api/${path.dirname(f).replaceAll("\\", "/")}`);
    expect(found.sort()).toEqual(Object.keys(HANDLERS).sort());
  });

  it.each(Object.entries(HANDLERS))("%s: every exported method has an operation", (route, mod) => {
    const methods = Object.keys(mod).filter((k) => HTTP.includes(k));
    expect(methods.length).toBeGreaterThan(0);
    for (const m of methods) expect(spec.paths[route], `${m} ${route}`).toHaveProperty(m.toLowerCase());
  });
});

describe("200 responses match their schema", () => {
  it.each([
    ["/api/categories", () => categories.GET()],
    ["/api/brands", () => brands.GET()],
    ["/api/banners", () => banners.GET()],
    ["/api/hello", () => hello.GET()],
  ])("GET %s", async (route, call) => {
    const body = await expectContract(await call(), route, 200);
    if (route !== "/api/hello") expect(body.items.length).toBeGreaterThan(0);
  });

  it.each([
    "",
    "limit=48",
    "page=99",
    "category=wine",
    "section=saver",
    "section=best&category=fruits",
    "featured=true",
    "featured=false&limit=48",
    "q=beef",
    "q=%25",
    "sort=price_asc",
    "sort=price_desc",
    "sort=rating&limit=48",
    "sort=discount&limit=48",
  ])("GET /api/products?%s", async (qs) => {
    await expectContract(await products.GET(req(`/api/products?${qs}`)), "/api/products", 200);
  });

  it("still matches when optional columns are NULL", async () => {
    await rollback(async () => {
      const conn = db();
      conn.prepare("INSERT INTO brands (label, title, icon, bg, href, position) VALUES ('B', 'T', '🧪', '#fff', NULL, 99)").run();
      conn.prepare("INSERT INTO banners (id, placement, title, cta_label, cta_href, position) VALUES ('b', 'side', 'T', 'Go', '/', 99)").run();
      conn.prepare(
        "INSERT INTO products (id, section, category, brand, title, icon, bg, rating, unit, price, stock) VALUES (500, 'new', 'wine', 'B', 'T', '🍷', '#fff', 0, '1', 1, 3)",
      ).run();
      await expectContract(await brands.GET(), "/api/brands", 200);
      await expectContract(await banners.GET(), "/api/banners", 200);
      const body = await expectContract(await products.GET(req("/api/products?category=wine")), "/api/products", 200);
      expect(body.items).toHaveLength(1);
    });
  });
});

describe("400 responses match the BadRequest problem", () => {
  it.each([
    "section=fresh",
    "sort=cheapest",
    "sort=constructor",
    "featured=yes",
    "page=0",
    "page=10001",
    "limit=49",
    `q=${"x".repeat(101)}`,
    "section=x&sort=y&limit=0",
  ])("GET /api/products?%s", async (qs) => {
    const body = await expectContract(await products.GET(req(`/api/products?${qs}`)), "/api/products", 400);
    expect(body.status).toBe(400);
  });
});
