"use client";

import { useState } from "react";
import { fromProductSummary, type ProductPage } from "@/lib/api";
import { TABS, type Section } from "@/lib/catalog";
import { apiProductsHref } from "@/lib/product-query";
import Carousel from "./carousel";
import ProductCard from "./product-card";
import { LoadError, Placeholders, useApi } from "./use-api";

type Props = { title: string; label: string; trackId: string; section: Section };

// Product carousel filtered by category tabs (Best Seller / Just Landing).
// Each tab is one GET /api/products?section=…&category=… request.
export default function ProductTabs({ title, label, trackId, section }: Props) {
  const [cat, setCat] = useState("all");
  const { data, error, retry } = useApi<ProductPage>(
    apiProductsHref({ section, category: cat === "all" ? undefined : cat, limit: 24 }),
  );

  const head = (
    <>
      <h2>{title}</h2>
      <div className="tabs" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.key} type="button" role="tab"
            aria-selected={t.key === cat} aria-controls={trackId}
            onClick={() => setCat(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>
    </>
  );

  return (
    <Carousel head={head} label={label} trackClass="product-track six" trackId={trackId} trackRole="tabpanel" resetKey={cat}>
      {error ? (
        <LoadError what={label} retry={retry} />
      ) : !data ? (
        <Placeholders count={6} label={label} />
      ) : data.items.length ? (
        data.items.map((s) => <ProductCard key={s.id} p={fromProductSummary(s)} />)
      ) : (
        <p style={{ color: "var(--muted)", padding: "24px 0" }}>No products in this category yet.</p>
      )}
    </Carousel>
  );
}
