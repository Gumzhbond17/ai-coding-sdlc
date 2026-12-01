import { stockLeft, type Product, type Section } from "./catalog";

// JSON shapes from openapi.yaml (components/schemas). Internally prices are plain cents; the API wraps
// them in Money and turns the raw stock columns into a Stock object. Safe to import from client code.

export type Money = { amount: number; currency: string };

export type ProductSummary = {
  id: number;
  section: Section;
  category: string;
  brand: string;
  title: string;
  icon: string;
  bg: string;
  rating: number;
  reviews: number;
  unit: string;
  price: Money;
  compareAt?: Money;
  deal?: { percentOff: number; endsAt: string };
  stock: { status: "in_stock" | "low" | "out_of_stock"; left?: number; allocation?: number; sold?: number };
  featured: boolean;
};

export type ProductPage = { items: ProductSummary[]; page: number; limit: number; total: number };

export type ItemList<T> = { items: T[] };

const CURRENCY = "USD";

export const money = (amount: number): Money => ({ amount, currency: CURRENCY });

/** Daily deals end at the next local midnight, the same moment the storefront countdown counts to. */
export function dealEndsAt(now = new Date()) {
  const end = new Date(now);
  end.setHours(24, 0, 0, 0);
  return end.toISOString();
}

function stockOf(p: Product): ProductSummary["stock"] {
  const left = stockLeft(p);
  const status = left === 0 ? "out_of_stock" : left !== undefined && left <= 5 ? "low" : "in_stock";
  return {
    status,
    ...(left === undefined ? {} : { left }),
    ...(p.stock === undefined ? {} : { allocation: p.stock, sold: p.sold ?? 0 }),
  };
}

/** Back from the API shape to the internal Product the storefront components render. */
export function fromProductSummary(s: ProductSummary): Product {
  return {
    id: s.id, section: s.section, cat: s.category, brand: s.brand, title: s.title, icon: s.icon, bg: s.bg,
    rating: s.rating, reviews: s.reviews, unit: s.unit, price: s.price.amount,
    old: s.compareAt?.amount, sale: s.deal?.percentOff, sold: s.stock.sold, stock: s.stock.allocation,
    featured: s.featured,
  };
}

export function toProductSummary(p: Product, endsAt: string): ProductSummary {
  return {
    id: p.id,
    section: p.section,
    category: p.cat,
    brand: p.brand,
    title: p.title,
    icon: p.icon,
    bg: p.bg,
    rating: p.rating,
    reviews: p.reviews,
    unit: p.unit,
    price: money(p.price),
    ...(p.old === undefined ? {} : { compareAt: money(p.old) }),
    ...(p.sale === undefined ? {} : { deal: { percentOff: p.sale, endsAt } }),
    stock: stockOf(p),
    featured: p.featured ?? false,
  };
}

/** RFC 9457 problem details, as used by every error response in the spec. */
export function problem(status: number, slug: string, title: string, extra: Record<string, unknown> = {}) {
  return Response.json(
    { type: `https://greenly.example/problems/${slug}`, title, status, ...extra },
    { status, headers: { "Content-Type": "application/problem+json" } },
  );
}
