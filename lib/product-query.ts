import type { Section } from "./catalog";

// Query parameters of GET /api/products (openapi.yaml), shared by the route handler and /search.

export const SORTS = {
  relevance: "Relevance",
  price_asc: "Price: low to high",
  price_desc: "Price: high to low",
  rating: "Top rated",
  discount: "Biggest discount",
} as const;

export type Sort = keyof typeof SORTS;

export const SECTIONS: Record<Section, string> = { saver: "Top Saver Today", best: "Best Seller", new: "Just Landing" };

export const PAGE_SIZE = 12;
export const MAX_LIMIT = 48;
export const MAX_PAGE = 10_000;
export const MAX_Q = 100;

export type ProductQuery = {
  section?: Section;
  category?: string;
  q?: string;
  featured?: boolean;
  sort: Sort;
  page: number;
  limit: number;
};

// Own keys only: `in` would also accept inherited names like "constructor", which then reach the SQL ORDER BY.
const isSection = (v: string): v is Section => Object.hasOwn(SECTIONS, v);
const isSort = (v: string): v is Sort => Object.hasOwn(SORTS, v);

function int(raw: string | undefined, min: number, max: number) {
  if (raw === undefined || raw === "") return undefined;
  // Plain decimal digits only: Number() would also accept "0x2", "1e1", "2.0" and "0b11".
  if (!/^\d+$/.test(raw)) return NaN;
  const n = Number(raw);
  return Number.isInteger(n) && n >= min && n <= max ? n : NaN;
}

/**
 * Parses and validates the product-list parameters. Invalid values fall back to the default and are
 * reported in `errors`: the API answers 400 with them, the search page just ignores them.
 */
export function parseProductQuery(get: (key: string) => string | undefined): { query: ProductQuery; errors: string[] } {
  const errors: string[] = [];
  const text = (key: string) => get(key)?.trim() || undefined;
  const query: ProductQuery = { sort: "relevance", page: 1, limit: PAGE_SIZE };

  const section = text("section");
  if (section && isSection(section)) query.section = section;
  else if (section) errors.push(`section must be one of: ${Object.keys(SECTIONS).join(", ")}.`);

  const category = text("category");
  if (category) query.category = category;

  const q = text("q");
  if (q && q.length > MAX_Q) errors.push(`q must be at most ${MAX_Q} characters.`);
  if (q) query.q = q.slice(0, MAX_Q);

  const featured = text("featured");
  if (featured === "true" || featured === "false") query.featured = featured === "true";
  else if (featured) errors.push("featured must be true or false.");

  const sort = text("sort");
  if (sort && isSort(sort)) query.sort = sort;
  else if (sort) errors.push(`sort must be one of: ${Object.keys(SORTS).join(", ")}.`);

  const page = int(text("page"), 1, MAX_PAGE);
  if (Number.isNaN(page)) errors.push(`page must be an integer from 1 to ${MAX_PAGE}.`);
  else if (page) query.page = page;

  const limit = int(text("limit"), 1, MAX_LIMIT);
  if (Number.isNaN(limit)) errors.push(`limit must be an integer from 1 to ${MAX_LIMIT}.`);
  else if (limit) query.limit = limit;

  return { query, errors };
}

/** GET /api/products URL for a query. Keys are always in the same order, so equal queries share a client cache entry. */
export function apiProductsHref(query: Partial<ProductQuery>) {
  const sp = new URLSearchParams();
  for (const key of ["section", "category", "q", "featured", "sort", "page", "limit"] as const) {
    const v = query[key];
    if (v !== undefined && v !== "") sp.set(key, String(v));
  }
  return `/api/products?${sp}`;
}

/** URL for /search with the given query, dropping defaults so links stay short. */
export function searchHref(query: Partial<ProductQuery>) {
  const sp = new URLSearchParams();
  if (query.q) sp.set("q", query.q);
  if (query.category) sp.set("category", query.category);
  if (query.section) sp.set("section", query.section);
  if (query.featured !== undefined) sp.set("featured", String(query.featured));
  if (query.sort && query.sort !== "relevance") sp.set("sort", query.sort);
  if (query.page && query.page > 1) sp.set("page", String(query.page));
  if (query.limit && query.limit !== PAGE_SIZE) sp.set("limit", String(query.limit));
  const s = sp.toString();
  return s ? `/search?${s}` : "/search";
}
