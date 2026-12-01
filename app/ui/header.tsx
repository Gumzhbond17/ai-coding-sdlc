import Link from "next/link";
import { Suspense } from "react";
import { getCategories } from "@/lib/queries";
import { HeaderActions, SearchForm, SearchFormFromUrl } from "./header-client";

const NAV = ["Fresh", "Frozen", "Demos", "Shop", "Blog", "Pages", "Shop"];

export default async function Header() {
  const categories = await getCategories();
  return (
    <header>
      <div className="topbar">
        <div className="wrap">
          <Link href="/" className="logo" aria-label="Greenly Grocery home">
            <span className="logo-mark" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h9.2a1 1 0 0 0 1-.8L20 8H6.2" /><circle cx="9" cy="20" r="1.3" /><circle cx="17" cy="20" r="1.3" /></svg>
            </span>
            <span className="logo-text"><strong>Greenly</strong><small>Grocery</small></span>
          </Link>

          <Suspense fallback={<SearchForm categories={categories} />}>
            <SearchFormFromUrl categories={categories} />
          </Suspense>

          <div className="hotline">
            <strong>8 800 332 65-66</strong>
            <small>Support 24/7</small>
          </div>

          <HeaderActions />
        </div>
      </div>

      <nav className="mainnav" aria-label="Main">
        <div className="wrap">
          <a href="#categories" className="btn-cat">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
            Shop by category
          </a>
          <ul className="nav-links">
            <li><a href="#">⚡ Deals Today</a></li>
            <li><a href="#">🏷 Special Prices</a></li>
            {NAV.map((label, i) => (
              <li key={i}><a href="#" className="chev">{label}</a></li>
            ))}
          </ul>
          <a href="#" className="recent">↻ Recently Viewed</a>
        </div>
      </nav>
    </header>
  );
}
