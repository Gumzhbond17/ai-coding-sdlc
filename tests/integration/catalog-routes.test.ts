import { describe, expect, it } from "vitest";
import { GET as getBanners } from "@/app/api/banners/route";
import { GET as getBrands } from "@/app/api/brands/route";
import { GET as getCategories } from "@/app/api/categories/route";
import { GET as getHello } from "@/app/api/hello/route";
import { BANNERS, BRANDS, CATEGORIES } from "@/lib/catalog";
import { db } from "@/lib/db";

async function json(res: Response) {
  expect(res.status).toBe(200);
  expect(res.headers.get("content-type")).toMatch(/^application\/json/);
  return res.json();
}

/** Runs `fn` inside a transaction that is always rolled back; the routes share the connection, so they see its rows. */
async function rollback(fn: () => Promise<void>) {
  const conn = db();
  conn.exec("BEGIN");
  try {
    await fn();
  } finally {
    conn.exec("ROLLBACK");
  }
}

describe("GET /api/categories", () => {
  it("returns every category in seed order", async () => {
    expect(await json(await getCategories())).toEqual({ items: CATEGORIES });
  });

  it("returns only the public fields (no position column)", async () => {
    const { items } = await json(await getCategories());
    for (const c of items) expect(Object.keys(c).sort()).toEqual(["icon", "key", "name"]);
  });
});

describe("GET /api/brands", () => {
  it("returns every brand offer in seed order", async () => {
    expect(await json(await getBrands())).toEqual({ items: BRANDS });
  });

  it("omits href when the column is NULL", async () => {
    await rollback(async () => {
      db().prepare("INSERT INTO brands (label, title, icon, bg, href, position) VALUES ('No Link', 'T', '🧪', '#fff', NULL, 99)").run();
      const { items } = await json(await getBrands());
      expect(items.at(-1)).toEqual({ label: "No Link", title: "T", icon: "🧪", bg: "#fff" });
    });
  });

  it("does not expose the internal id or position", async () => {
    const { items } = await json(await getBrands());
    for (const b of items) {
      expect(b).not.toHaveProperty("id");
      expect(b).not.toHaveProperty("position");
    }
  });
});

describe("GET /api/banners", () => {
  it("returns every banner in seed order", async () => {
    expect(await json(await getBanners())).toEqual({ items: BANNERS });
  });

  it("decodes the icons JSON column and regroups the CTA", async () => {
    const { items } = await json(await getBanners());
    expect(items[0].icons).toEqual(["🧃", "🥛"]);
    expect(items[0].cta).toEqual({ label: "Shop Now", href: "/search?section=new" });
    expect(items[0]).not.toHaveProperty("cta_label");
  });

  it("omits text when the column is NULL and defaults icons to []", async () => {
    await rollback(async () => {
      db().prepare("INSERT INTO banners (id, placement, title, cta_label, cta_href, position) VALUES ('plain', 'side', 'T', 'Go', '/', 99)").run();
      const { items } = await json(await getBanners());
      expect(items.at(-1)).toEqual({ id: "plain", placement: "side", title: "T", icons: [], cta: { label: "Go", href: "/" } });
    });
  });

  it("keeps line breaks in text", async () => {
    const { items } = await json(await getBanners());
    expect(items.find((b: { id: string }) => b.id === "seeds-sale").text).toBe("Synthetic seeds\nNet 2.0 OZ");
  });
});

describe("GET /api/hello", () => {
  it("answers with a greeting", async () => {
    expect(await json(await getHello())).toEqual({ message: "Hello, World!" });
  });
});
