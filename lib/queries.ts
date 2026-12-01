import { cacheLife, cacheTag } from "next/cache";
import type { SQLInputValue } from "node:sqlite";
import type { Banner, Brand, Category, Product, Section } from "./catalog";
import { db } from "./db";
import type { ProductQuery, Sort } from "./product-query";

// Cached reads for the home page, /search and the /api routes. Everything is tagged "catalog", so
// revalidateTag("catalog") after a write refreshes them; otherwise entries live for minutes.
// SQLite rows have a null prototype, so each row is copied into a plain object (React can't pass the former).

type Row = Record<string, SQLInputValue>;

const str = (v: SQLInputValue) => String(v);
const num = (v: SQLInputValue) => Number(v);
const opt = (v: SQLInputValue) => (v === null ? undefined : Number(v));

function toProduct(r: Row): Product {
  const p: Product = {
    id: num(r.id), section: str(r.section) as Section, cat: str(r.category), brand: str(r.brand),
    title: str(r.title), icon: str(r.icon), bg: str(r.bg), rating: num(r.rating), reviews: num(r.reviews),
    unit: str(r.unit), price: num(r.price),
  };
  // Leave optional fields out rather than set to undefined, matching the seed objects.
  const old = opt(r.old_price), sale = opt(r.sale), sold = opt(r.sold), stock = opt(r.stock);
  if (old !== undefined) p.old = old;
  if (sale !== undefined) p.sale = sale;
  if (sold !== undefined) p.sold = sold;
  if (stock !== undefined) p.stock = stock;
  if (r.featured) p.featured = true;
  return p;
}

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const rows = db().prepare("SELECT key, name, icon FROM categories ORDER BY position").all() as Row[];
  return rows.map((r) => ({ key: str(r.key), name: str(r.name), icon: str(r.icon) }));
}

export async function getBrands(): Promise<Brand[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const rows = db().prepare("SELECT label, title, icon, bg, href FROM brands ORDER BY position").all() as Row[];
  return rows.map((r) => ({
    label: str(r.label), title: str(r.title), icon: str(r.icon), bg: str(r.bg),
    ...(r.href === null ? {} : { href: str(r.href) }),
  }));
}

export async function getBanners(): Promise<Banner[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const rows = db().prepare("SELECT * FROM banners ORDER BY position").all() as Row[];
  return rows.map((r) => ({
    id: str(r.id), placement: str(r.placement) as Banner["placement"], title: str(r.title),
    ...(r.text === null ? {} : { text: str(r.text) }),
    icons: JSON.parse(str(r.icons)) as string[],
    cta: { label: str(r.cta_label), href: str(r.cta_href) },
  }));
}

const ORDER: Record<Sort, string> = {
  relevance: "p.id",
  price_asc: "p.price ASC, p.id",
  price_desc: "p.price DESC, p.id",
  rating: "p.rating DESC, p.reviews DESC, p.id",
  discount: "COALESCE(p.sale, 0) DESC, p.id",
};

const escapeLike = (s: string) => s.replace(/[\\%_]/g, (c) => `\\${c}`);

export type ProductList = { items: Product[]; page: number; limit: number; total: number };

/** Filter, search, sort and page products. Every keyword must match the title, brand or category name. */
export async function listProducts(query: ProductQuery): Promise<ProductList> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");

  const where: string[] = [];
  const args: SQLInputValue[] = [];
  if (query.section) { where.push("p.section = ?"); args.push(query.section); }
  if (query.category) { where.push("p.category = ?"); args.push(query.category); }
  if (query.featured !== undefined) { where.push("p.featured = ?"); args.push(query.featured ? 1 : 0); }
  const terms = query.q?.split(/\s+/).filter(Boolean) ?? [];
  for (const term of terms) {
    where.push("(p.title LIKE ? ESCAPE '\\' OR p.brand LIKE ? ESCAPE '\\' OR c.name LIKE ? ESCAPE '\\')");
    const like = `%${escapeLike(term)}%`;
    args.push(like, like, like);
  }

  const from = `FROM products p JOIN categories c ON c.key = p.category${where.length ? ` WHERE ${where.join(" AND ")}` : ""}`;
  // Relevance with a keyword: titles that start with the first keyword come first.
  let order = ORDER[query.sort];
  const orderArgs: SQLInputValue[] = [];
  if (query.sort === "relevance" && terms.length) {
    order = `CASE WHEN p.title LIKE ? ESCAPE '\\' THEN 0 ELSE 1 END, ${order}`;
    orderArgs.push(`${escapeLike(terms[0])}%`);
  }

  const conn = db();
  const { n } = conn.prepare(`SELECT COUNT(*) AS n ${from}`).get(...args) as { n: number };
  const rows = conn
    .prepare(`SELECT p.* ${from} ORDER BY ${order} LIMIT ? OFFSET ?`)
    .all(...args, ...orderArgs, query.limit, (query.page - 1) * query.limit) as Row[];

  return { items: rows.map(toProduct), page: query.page, limit: query.limit, total: Number(n) };
}
