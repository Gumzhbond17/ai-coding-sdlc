"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { fmt, stockLeft, type Product } from "@/lib/catalog";
import QtyStepper, { clampQty } from "./qty-stepper";
import Stars from "./stars";
import { useStore } from "./store-provider";
import WishButton from "./wish-button";

export default function ProductCard({ p }: { p: Product }) {
  const { addToCart, toast } = useStore();
  const [qty, setQty] = useState("1");
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(false), 1200);
    return () => clearTimeout(t);
  }, [added]);

  const hasStock = typeof p.stock === "number" && p.stock > 0;
  const out = stockLeft(p) === 0;
  const pct = hasStock ? Math.min(100, Math.round(((p.sold ?? 0) / p.stock!) * 100)) : 0;

  function onAdd() {
    const n = clampQty(Number(qty));
    setQty(String(n));
    addToCart(p.id, n);
    setAdded(true);
    toast(`${n} × ${p.title} added to cart`);
  }

  return (
    <article className={`card${p.featured ? " is-featured" : ""}`}>
      {p.sale ? <span className="sale-tag">Save {p.sale}%</span> : null}
      <WishButton p={p} />
      <div className="pimg" style={{ background: p.bg }} aria-hidden="true">{p.icon}</div>
      <div className="p-brand">{p.brand}</div>
      <Link href={`/products/${p.id}`} className="p-title">{p.title}</Link>
      <Stars rating={p.rating} reviews={p.reviews} />
      <div className="p-unit">{p.unit}</div>
      <div className={`price${p.old ? " is-sale" : ""}`}>
        {fmt(p.price)}
        {p.old ? <del>{fmt(p.old)}</del> : null}
      </div>
      {hasStock ? (
        <>
          <div className="progress" aria-hidden="true"><i style={{ width: `${pct}%` }} /></div>
          <div className="sold">Sold: {p.sold}/{p.stock}</div>
        </>
      ) : null}
      <div className="actions">
        <div className="qty-row">
          <QtyStepper value={qty} onChange={setQty} disabled={out} />
          <span className="line-total">Total: {fmt(p.price * clampQty(Number(qty)))}</span>
        </div>
        {out ? (
          <button type="button" className="btn-primary" disabled>Out of stock</button>
        ) : (
          <button type="button" className={`btn-primary add-cart${added ? " added" : ""}`} onClick={onAdd}>
            {added ? "Added ✓" : "Add To Cart"}
          </button>
        )}
      </div>
    </article>
  );
}
