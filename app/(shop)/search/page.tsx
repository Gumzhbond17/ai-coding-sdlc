import type { Metadata } from "next";
import { Suspense } from "react";
import Breadcrumb from "@/app/ui/breadcrumb";
import SearchResults from "./search-results";

export const metadata: Metadata = {
  title: "Search · Greenly Grocery",
  description: "Search Greenly Grocery products by keyword and category.",
};

// DESIGN.md §10 Search Results. Static shell; SearchResults reads the URL and fetches /api/products in the browser.
export default function SearchPage() {
  return (
    <main>
      <div className="wrap">
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Search" }]} />
      </div>
      {/* useSearchParams needs a boundary: the fallback is what the prerendered shell shows. */}
      <Suspense fallback={<div className="wrap"><p className="search-status">Searching…</p></div>}>
        <SearchResults />
      </Suspense>
    </main>
  );
}
