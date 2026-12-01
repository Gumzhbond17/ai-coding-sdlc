"use client";

import { createContext, use, useCallback, useMemo, useRef, useState } from "react";
import { PRODUCTS, stockLeft } from "@/lib/catalog";

// Client-only demo state; the server is the source of truth in prod.
type Store = {
  cartCount: number;
  cartTotal: number; // cents
  wishlist: ReadonlySet<number>;
  addToCart: (id: number, qty: number) => void;
  toggleWish: (id: number) => boolean;
  toast: (msg: string) => void;
};

const StoreContext = createContext<Store | null>(null);

export function useStore() {
  const store = use(StoreContext);
  if (!store) throw new Error("useStore must be used inside <StoreProvider>");
  return store;
}

export default function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<ReadonlyMap<number, number>>(new Map());
  const [wishlist, setWishlist] = useState<ReadonlySet<number>>(new Set());
  const [toastMsg, setToastMsg] = useState("");
  const [toastShown, setToastShown] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    setToastShown(true);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastShown(false), 1800);
  }, []);

  const addToCart = useCallback((id: number, qty: number) => {
    setCart((prev) => {
      const p = PRODUCTS.find((x) => x.id === id);
      const left = p ? stockLeft(p) : undefined; // undefined = stock not tracked
      const total = (prev.get(id) ?? 0) + qty;
      return new Map(prev).set(id, left === undefined ? total : Math.min(total, left));
    });
  }, []);

  // Mirrors the latest wishlist so fast toggles before a re-render see each other's result.
  const wishRef = useRef(wishlist);
  const toggleWish = useCallback((id: number) => {
    const next = new Set(wishRef.current);
    const on = !next.has(id);
    if (on) next.add(id);
    else next.delete(id);
    wishRef.current = next;
    setWishlist(next);
    return on;
  }, []);

  const store = useMemo<Store>(() => {
    let cartCount = 0;
    let cartTotal = 0;
    cart.forEach((qty, id) => {
      const p = PRODUCTS.find((x) => x.id === id);
      cartCount += qty;
      cartTotal += (p?.price ?? 0) * qty;
    });
    return { cartCount, cartTotal, wishlist, addToCart, toggleWish, toast };
  }, [cart, wishlist, addToCart, toggleWish, toast]);

  return (
    <StoreContext value={store}>
      {children}
      <div className={`toast${toastShown ? " show" : ""}`} role="status" aria-live="polite">
        {toastMsg}
      </div>
    </StoreContext>
  );
}
