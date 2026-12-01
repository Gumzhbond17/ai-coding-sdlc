"use client";

import { useEffect, useId, useRef, useState } from "react";
import { fmt, stockLeft, type Product } from "@/lib/catalog";
import Dialog from "./dialog";
import QtyStepper, { clampQty } from "./qty-stepper";
import { useStore } from "./store-provider";
import WishButton from "./wish-button";

// Quantity + Add To Cart + wishlist for the detail page; out of stock swaps in "Notify me".
export default function PurchaseActions({ p }: { p: Product }) {
  const { addToCart, toast } = useStore();
  const [qty, setQty] = useState("1");
  const [added, setAdded] = useState(false);
  const [notifyOpen, setNotifyOpen] = useState(false);
  const [notifyError, setNotifyError] = useState("");
  const emailRef = useRef<HTMLInputElement>(null);
  const formId = useId();

  const left = stockLeft(p);
  const out = left === 0;
  const max = Math.min(99, left || 99);
  const n = clampQty(Number(qty), max);

  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(false), 1200);
    return () => clearTimeout(t);
  }, [added]);

  // Child effects run first, so the dialog is already open here; start in the field, not on ✕.
  useEffect(() => {
    if (notifyOpen) emailRef.current?.focus();
  }, [notifyOpen]);

  function onAdd() {
    setQty(String(n));
    addToCart(p.id, n);
    setAdded(true);
    toast(`${n} × ${p.title} added to cart`);
  }

  function onNotify(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = emailRef.current!;
    if (!email.value.trim() || !email.checkValidity()) {
      setNotifyError("Please enter a valid email.");
      email.focus();
      return;
    }
    // Demo only: a real endpoint would store the subscription server-side.
    setNotifyOpen(false);
    setNotifyError("");
    e.currentTarget.reset();
    toast(`We'll email you when ${p.title} is back`);
  }

  return (
    <div className="buy">
      <div className="buy-row">
        <QtyStepper value={qty} onChange={setQty} max={max} disabled={out} size="lg" />
        {out ? (
          <button type="button" className="btn-primary is-lg" disabled>Out of stock</button>
        ) : (
          <button type="button" className={`btn-primary is-lg${added ? " added" : ""}`} onClick={onAdd}>
            {added ? "Added ✓" : "Add To Cart"}
          </button>
        )}
        <WishButton p={p} className="btn-wish" />
      </div>
      {out ? null : <span className="line-total">Total: {fmt(p.price * n)}</span>}
      {out ? (
        <button type="button" className="btn-outline" onClick={() => setNotifyOpen(true)}>Notify me when it&apos;s back</button>
      ) : null}

      <Dialog
        open={notifyOpen}
        onClose={() => { setNotifyOpen(false); setNotifyError(""); }}
        title="Get notified"
        actions={
          <>
            <button type="button" className="btn-outline" onClick={() => setNotifyOpen(false)}>Cancel</button>
            <button type="submit" form={formId} className="btn-primary">Notify me</button>
          </>
        }
      >
        <p>We&apos;ll send one email when {p.title} is back in stock.</p>
        <form id={formId} onSubmit={onNotify} noValidate style={{ marginTop: 14 }}>
          <div className="field" style={{ marginBottom: 0 }}>
            <label className="sr-only" htmlFor={`${formId}-email`}>Email</label>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>
            <input ref={emailRef} id={`${formId}-email`} name="email" type="email" placeholder="youremail@domain.com" autoComplete="email" maxLength={254} required />
          </div>
          <p className="form-msg err" role="status">{notifyError}</p>
        </form>
      </Dialog>
    </div>
  );
}
