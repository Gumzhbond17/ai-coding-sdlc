"use client";

import Form from "next/form";
import { usePathname, useSearchParams } from "next/navigation";
import { fmt, type Category } from "@/lib/catalog";
import { useStore } from "./store-provider";

type SearchFormProps = { categories: Category[]; q?: string; category?: string };

// GET form to /search; next/form turns the submit into a client-side navigation.
export function SearchForm({ categories, q = "", category = "" }: SearchFormProps) {
  return (
    <Form action="/search" className="search" role="search">
      <label className="sr-only" htmlFor="searchCat">Category</label>
      <select id="searchCat" name="category" defaultValue={category}>
        <option value="">All categories</option>
        {categories.map((c) => <option key={c.key} value={c.key}>{c.name}</option>)}
      </select>
      <label className="sr-only" htmlFor="searchQ">Search products</label>
      <input id="searchQ" name="q" type="search" defaultValue={q} placeholder="I'm searching for..." maxLength={100} autoComplete="off" />
      <button type="submit" aria-label="Search">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
      </button>
    </Form>
  );
}

// On /search the header form mirrors the URL, so it never shows a stale query after refining.
// Reads search params, so the header renders it inside <Suspense> with a plain SearchForm fallback.
export function SearchFormFromUrl({ categories }: { categories: Category[] }) {
  const onSearch = usePathname() === "/search";
  const params = useSearchParams();
  const q = onSearch ? params.get("q") ?? "" : "";
  const category = onSearch ? params.get("category") ?? "" : "";
  // Remount when the values change: the fields are uncontrolled.
  return <SearchForm key={`${q}\n${category}`} categories={categories} q={q} category={category} />;
}

export function HeaderActions() {
  const { cartCount, cartTotal, wishlist } = useStore();

  return (
    <div className="header-actions">
      <a href="#" className="icon-btn" aria-label="Account">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></svg>
      </a>
      <a href="#" className="icon-btn" aria-label="Wishlist">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" /></svg>
        <span className="count">{wishlist.size}</span>
      </a>
      <a href="#" className="cart" aria-label="Cart">
        <span className="icon-btn">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 7h12l-1 13H7L6 7Z" /><path d="M9 7a3 3 0 0 1 6 0" /></svg>
          <span className="count">{cartCount}</span>
        </span>
        <span className="cart-meta"><small>Your Cart</small><strong>{fmt(cartTotal)}</strong></span>
      </a>
    </div>
  );
}
