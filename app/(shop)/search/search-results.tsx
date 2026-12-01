"use client";

import Form from "next/form";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { fromProductSummary, type ItemList, type ProductPage } from "@/lib/api";
import type { Category } from "@/lib/catalog";
import { PAGE_SIZE, SECTIONS, SORTS, apiProductsHref, parseProductQuery, searchHref, type ProductQuery } from "@/lib/product-query";
import ProductCard from "@/app/ui/product-card";
import { LoadError, Placeholders, useApi } from "@/app/ui/use-api";

// Reads the query from the URL and fetches GET /api/products + /api/categories in the browser.
export default function SearchResults() {
  const params = useSearchParams();
  const { query } = parseProductQuery((key) => params.get(key) ?? undefined);
  const products = useApi<ProductPage>(apiProductsHref(query));
  const categories = useApi<ItemList<Category>>("/api/categories");

  const cats = categories.data?.items ?? [];
  const categoryName = cats.find((c) => c.key === query.category)?.name;
  const title = query.q
    ? `Results for “${query.q}”`
    : categoryName ?? (query.section ? SECTIONS[query.section] : query.category ? "Products" : "All products");
  const total = products.data?.total;

  return (
    <>
      <section className="search-head">
        <div className="wrap">
          <div className="sec-head">
            <h1>{title}</h1>
            <span className="search-count" role="status">
              {total === undefined ? (products.error ? "" : "Searching…") : `${total} ${total === 1 ? "product" : "products"}`}
            </span>
          </div>

          {/* Remount when the URL changes so the uncontrolled fields show the current values. Only the select
              remounts when the category list arrives, so a keyword typed while it loads is kept. */}
          <Form key={searchHref(query)} action="/search" className="refine" role="search">
            {query.section ? <input type="hidden" name="section" value={query.section} /> : null}
            {query.featured !== undefined ? <input type="hidden" name="featured" value={String(query.featured)} /> : null}
            {query.limit !== PAGE_SIZE ? <input type="hidden" name="limit" value={query.limit} /> : null}
            <div className="field">
              <label className="sr-only" htmlFor="refineQ">Keyword</label>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
              <input id="refineQ" name="q" type="search" defaultValue={query.q} placeholder="Keyword" maxLength={100} autoComplete="off" />
            </div>
            <label className="sr-only" htmlFor="refineCat">Category</label>
            <select key={cats.length} id="refineCat" name="category" className="select" defaultValue={query.category ?? ""}>
              <option value="">All categories</option>
              {cats.map((c) => <option key={c.key} value={c.key}>{c.name}</option>)}
            </select>
            <label className="sr-only" htmlFor="refineSort">Sort by</label>
            <select id="refineSort" name="sort" className="select" defaultValue={query.sort}>
              {Object.entries(SORTS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select>
            <button type="submit" className="btn-primary">Search</button>
          </Form>
        </div>
      </section>

      <section className="section alt">
        <div className="wrap">
          {products.error ? (
            <LoadError what="products" retry={products.retry} />
          ) : !products.data ? (
            <div className="results-grid"><Placeholders count={PAGE_SIZE} label="products" /></div>
          ) : products.data.items.length ? (
            <>
              <div className="results-grid">
                {products.data.items.map((s) => <ProductCard key={s.id} p={fromProductSummary(s)} />)}
              </div>
              <Pager query={query} page={products.data.page} pages={Math.ceil(products.data.total / products.data.limit)} />
            </>
          ) : products.data.total > 0 ? (
            // Page number is past the last page: products match, so offer a way back instead of "no results".
            <div className="search-empty">
              <p>This page is past the end of the results.</p>
              <Link
                href={searchHref({ ...query, page: Math.ceil(products.data.total / products.data.limit) })}
                className="btn-outline"
              >
                Go to last page
              </Link>
            </div>
          ) : (
            <div className="search-empty">
              <p>No products match your search.</p>
              <Link href="/search" className="btn-outline">Clear filters</Link>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

/** Page numbers to show: all when few, otherwise first, last and a window around the current page. */
function pageList(page: number, pages: number): (number | "gap")[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  const keep = new Set([1, pages, page - 1, page, page + 1].filter((n) => n >= 1 && n <= pages));
  const out: (number | "gap")[] = [];
  [...keep].sort((a, b) => a - b).forEach((n, i, all) => {
    if (i && n - all[i - 1] > 1) out.push("gap");
    out.push(n);
  });
  return out;
}

function Pager({ query, page, pages }: { query: ProductQuery; page: number; pages: number }) {
  if (pages <= 1) return null;
  return (
    <nav className="pager" aria-label="Pagination">
      {page > 1 ? <Link href={searchHref({ ...query, page: page - 1 })} className="arrow" aria-label="Previous page">‹</Link> : null}
      {pageList(page, pages).map((n, i) =>
        n === "gap" ? (
          <span key={`gap${i}`} className="pager-gap" aria-hidden="true">…</span>
        ) : (
          <Link
            key={n} href={searchHref({ ...query, page: n })} className={`arrow${n === page ? " is-active" : ""}`}
            aria-current={n === page ? "page" : undefined} aria-label={`Page ${n}`}
          >
            {n}
          </Link>
        ),
      )}
      {page < pages ? <Link href={searchHref({ ...query, page: page + 1 })} className="arrow" aria-label="Next page">›</Link> : null}
    </nav>
  );
}
